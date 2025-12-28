from flask import Blueprint, request, jsonify, current_app
from models import db, Auction, Bid, Payment, User
from datetime import datetime
import jwt
import os
from werkzeug.utils import secure_filename

auction_bp = Blueprint('auction', __name__)

UPLOAD_FOLDER = 'static/uploads'  # Directory to save uploaded images
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}

# Ensure the UPLOAD_FOLDER exists
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# Function to check allowed file extensions
def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@auction_bp.route('/create_auction', methods=['POST'])
def create_auction():
    try:
        # Check for image in request
        if 'img' not in request.files:
            return jsonify({"error": "Image file is required"}), 400

        image = request.files['img']

        # Validate the image file
        if image and allowed_file(image.filename):
            filename = secure_filename(image.filename)
            image_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
            image.save(image_path)  # Save the file to the upload folder
        else:
            return jsonify({"error": "Invalid image format"}), 400

        # Retrieve other data from form
        data = request.form
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({"error": "Authorization token is missing"}), 401

        # Decode the token
        token = token.split()[1]
        decoded = jwt.decode(token, 'your_secret_key', algorithms=["HS256"])
        seller_id = decoded.get('user_id')
        if not seller_id:
            return jsonify({"error": "Invalid token"}), 401

        # Create a new auction
        new_auction = Auction(
            item_name=data.get('item_name'),
            description=data.get('description'),
            starting_price=float(data.get('starting_price')),
            seller_id=seller_id,
            end_date=datetime.strptime(data.get('end_date'), '%Y-%m-%d %H:%M:%S'),
            image_path=image_path
        )
        db.session.add(new_auction)
        db.session.commit()

        return jsonify({"message": "Auction created successfully"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@auction_bp.route('/auctions/<int:seller_id>', methods=['GET'])
def list_auctions_by_seller(seller_id):
    try:
        # Query auctions where the seller_id matches
        auctions = Auction.query.filter_by(seller_id=seller_id).all()
        if not auctions:
            return jsonify({"message": "No auctions found for this seller"}), 404

        # Serialize the auction data
        auction_list = []
        for a in auctions:
            # Check if the auction has a bid lock
            locked_bid = None
            payment_details = None
            bid_lock_status = False
            buyer_details = None

            if a.bid_lock:
                locked_bid = Bid.query.get(a.bid_lock)
                bid_lock_status = locked_bid is not None

                # Fetch the buyer's details if a bid exists
                if locked_bid:
                    buyer = User.query.get(locked_bid.bidder_id)
                    if buyer:
                        buyer_details = {
                            "name": buyer.name,
                            "address": buyer.address,
                            "mobile_number": buyer.mobile_number
                        }

                # Fetch the most recent payment related to the locked bid
                payment = (
                    Payment.query.filter_by(auction_id=a.id, user_id=locked_bid.bidder_id)
                    .order_by(Payment.created_at.desc())
                    .first()
                )

                if payment:
                    payment_details = {
                        "payment_id": payment.payment_id,
                        "order_id": payment.order_id,
                        "amount": payment.amount,
                        "currency": payment.currency,
                        "status": payment.status,
                        "created_at": payment.created_at.strftime('%Y-%m-%d %H:%M:%S')
                    }

            # Collect auction details
            auction_list.append({
                "id": a.id,
                "item_name": a.item_name,
                "description": a.description,
                "starting_price": a.starting_price,
                "seller_id": a.seller_id,
                "start_date": a.start_date.strftime('%Y-%m-%d %H:%M:%S'),
                "end_date": a.end_date.strftime('%Y-%m-%d %H:%M:%S'),
                "status": a.status,
                "image_path": f"/static/uploads/{os.path.basename(a.image_path)}" if a.image_path else None,
                "bid_lock_status": bid_lock_status,
                "locked_bid": {
                    "id": locked_bid.id if locked_bid else None,
                    "bid_amount": locked_bid.bid_amount if locked_bid else None,
                    "bid_time": locked_bid.bid_time.strftime('%Y-%m-%d %H:%M:%S') if locked_bid else None,
                } if locked_bid else None,
                "payment_details": payment_details,
                "buyer_details": buyer_details  # Add buyer details if available
            })

        # Return the serialized data
        total_auctions = len(auction_list)
        return jsonify({"total_auctions": total_auctions, "auctions": auction_list}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500



@auction_bp.route('/auctions', methods=['GET'])
def list_auctions():
    # Fetch all open auctions along with the seller's details (join with User)
    auctions = db.session.query(Auction, User).join(User, User.id == Auction.seller_id).filter(
        Auction.status == 'open').all()

    auction_list = [
        {
            "id": a[0].id,
            "item_name": a[0].item_name,
            "description": a[0].description,
            "starting_price": a[0].starting_price,
            "start_date": a[0].start_date.strftime('%Y-%m-%d'),  # Format the start date
            "end_date": a[0].end_date.strftime('%Y-%m-%d'),  # Format the end date
            "image": a[0].image_path,
            "status": a[0].status,
            "seller": {
                "name": a[1].name,
                "address": a[1].address,
                "mobile_number": a[1].mobile_number
            }
        }
        for a in auctions
    ]

    total_auctions = len(auction_list)  # Get the total count of auctions
    return jsonify({
        "total_auctions": total_auctions,
        "auctions": auction_list
    }), 200


@auction_bp.route('/delete_auction/<int:auction_id>', methods=['DELETE'])
def delete_auction(auction_id):
    try:
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({"error": "Authorization token is missing"}), 401

        # Decode the token
        token = token.split()[1]
        decoded = jwt.decode(token, 'your_secret_key', algorithms=["HS256"])
        seller_id = decoded.get('user_id')
        if not seller_id:
            return jsonify({"error": "Invalid token"}), 401

        # Find the auction
        auction = Auction.query.get(auction_id)
        if not auction:
            return jsonify({"error": "Auction not found"}), 404

        # Check if the seller is the owner
        if auction.seller_id != seller_id:
            return jsonify({"error": "You are not authorized to delete this auction"}), 403

        # Delete the auction and remove the image file
        if os.path.exists(auction.image_path):
            os.remove(auction.image_path)
        db.session.delete(auction)
        db.session.commit()

        return jsonify({"message": "Auction deleted successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@auction_bp.route('/update_auction/<int:auction_id>', methods=['PUT'])
def update_auction(auction_id):
    try:
        # Authentication
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({"error": "Authorization token is missing"}), 401

        token = token.split()[1]
        decoded = jwt.decode(token, 'your_secret_key', algorithms=["HS256"])
        seller_id = decoded.get('user_id')
        if not seller_id:
            return jsonify({"error": "Invalid token"}), 401

        # Fetch auction
        auction = Auction.query.get(auction_id)
        if not auction:
            return jsonify({"error": "Auction not found"}), 404

        if auction.seller_id != seller_id:
            return jsonify({"error": "You are not authorized to update this auction"}), 403

        # Parse form data
        data = request.form
        image = request.files.get('img')

        # Handle image upload
        if image and allowed_file(image.filename):
            if auction.image_path and os.path.exists(auction.image_path):
                os.remove(auction.image_path)  # Remove old image

            filename = secure_filename(image.filename)
            image_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
            image.save(image_path)
            auction.image_path = image_path

        # Update fields
        auction.item_name = data.get('item_name', auction.item_name)
        auction.description = data.get('description', auction.description)
        auction.starting_price = float(data.get('starting_price', auction.starting_price))
        auction.start_date = datetime.strptime(data.get('start_date'), '%Y-%m-%dT%H:%M')
        auction.end_date = datetime.strptime(data.get('end_date'), '%Y-%m-%dT%H:%M')
        auction.status = data.get('status', auction.status)

        db.session.commit()
        return jsonify({"message": "Auction updated successfully"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@auction_bp.route('/update_auction_status/<int:auction_id>', methods=['PUT'])
def update_auction_status(auction_id):
    try:
        # Authentication
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({"error": "Authorization token is missing"}), 401

        token = token.split()[1]
        decoded = jwt.decode(token, 'your_secret_key', algorithms=["HS256"])
        seller_id = decoded.get('user_id')
        if not seller_id:
            return jsonify({"error": "Invalid token"}), 401

        # Fetch auction
        auction = Auction.query.get(auction_id)
        if not auction:
            return jsonify({"error": "Auction not found"}), 404

        if auction.seller_id != seller_id:
            return jsonify({"error": "You are not authorized to update this auction"}), 403

        # Parse form data
        data = request.form
        auction.status = data.get('status', auction.status)

        db.session.commit()
        return jsonify({"message": "Auction updated successfully"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@auction_bp.route('/auctions/by-buyer/<int:buyer_id>', methods=['GET'])
def get_auctions_by_buyer(buyer_id):
    try:
        # Fetch all unique auction IDs where the buyer has placed bids
        bids = Bid.query.filter_by(bidder_id=buyer_id).all()

        if not bids:
            return jsonify({"message": "No bids found for this buyer.", "auctions": []}), 404

        # Use a set to ensure uniqueness of auction IDs
        unique_auction_ids = {bid.auction_id for bid in bids}

        # Fetch auction details for unique auction IDs
        auctions = []
        for auction_id in unique_auction_ids:
            auction = Auction.query.get(auction_id)
            if auction:
                # Check if the auction's bid_lock is set to this buyer's bid
                locked_bid = None
                bid_lock_status = False
                payment_details = None

                if auction.bid_lock:
                    locked_bid = Bid.query.get(auction.bid_lock)
                    bid_lock_status = locked_bid and locked_bid.bidder_id == buyer_id

                    # Fetch payment details for the auction and buyer
                    payment = (
                        Payment.query.filter_by(
                            auction_id=auction.id,
                            user_id=buyer_id
                        )
                        .order_by(Payment.created_at.desc())
                        .first()
                    )

                    if payment:
                        payment_details = {
                            "payment_id": payment.payment_id,
                            "order_id": payment.order_id,
                            "amount": payment.amount,
                            "currency": payment.currency,
                            "status": payment.status,
                            "created_at": payment.created_at
                        }

                # Fetch seller's details from User table
                seller = User.query.get(auction.seller_id)

                # Collect auction details along with seller info
                auctions.append({
                    "id": auction.id,
                    "item_name": auction.item_name,
                    "description": auction.description,
                    "starting_price": auction.starting_price,
                    "seller_id": auction.seller_id,
                    "start_date": auction.start_date,
                    "end_date": auction.end_date,
                    "status": auction.status,
                    "image": auction.image_path,
                    "bid_lock_status": bid_lock_status,
                    "locked_bid": {
                        "id": locked_bid.id if locked_bid else None,
                        "bid_amount": locked_bid.bid_amount if locked_bid else None,
                        "bid_time": locked_bid.bid_time if locked_bid else None,
                    } if locked_bid else None,
                    "payment_details": payment_details,
                    "seller": {
                        "name": seller.name,
                        "address": seller.address,
                        "mobile_number": seller.mobile_number
                    }
                })

        return jsonify({"message": "Auctions retrieved successfully.", "auctions": auctions}), 200

    except Exception as e:
        return jsonify({"message": "An error occurred.", "error": str(e)}), 500


