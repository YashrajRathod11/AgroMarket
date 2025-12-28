import razorpay
from flask import Blueprint, request, jsonify
from config import Config
from models import db, Auction, Bid, Payment

payment_bp = Blueprint('payment', __name__)

# Initialize Razorpay client
razorpay_client = razorpay.Client(auth=(Config.RAZORPAY_KEY_ID, Config.RAZORPAY_KEY_SECRET))


from datetime import datetime

@payment_bp.route('/create_order', methods=['POST'])
def create_order():
    data = request.get_json()
    auction_id = data['auction_id']
    bidder_id = data['bidder_id']
    amount = data['amount']  # Amount in INR; convert to paise (e.g., 100 INR = 10000 paise)

    # Fetch auction to verify amount
    auction = Auction.query.get(auction_id)
    if not auction or auction.status != 'closed':
        return jsonify({"message": "Auction is running..."}), 400

    # Convert to paise as Razorpay requires amount in the smallest currency unit
    amount_in_paise = int(amount * 100)

    try:
        # Create Razorpay order
        order = razorpay_client.order.create({
            "amount": amount_in_paise,
            "currency": "INR",
            "payment_capture": "1"
        })

        # Insert payment details into the database
        payment = Payment(
            auction_id=auction_id,
            user_id=bidder_id,  # Assuming auction has user_id (highest bidder)
            order_id=order['id'],
            amount=amount,
            currency="INR",
            status="created",
            created_at=datetime.utcnow()
        )
        db.session.add(payment)
        db.session.commit()

        # Return order details
        return jsonify({
            "order_id": order['id'],
            "currency": "INR",
            "amount": amount_in_paise,
            "message": "Order created and saved successfully."
        }), 201

    except Exception as e:
        # Handle errors (e.g., database or Razorpay issues)
        db.session.rollback()
        return jsonify({"message": "Failed to create order.", "error": str(e)}), 500



@payment_bp.route('/verify_payment', methods=['POST'])
def verify_payment():
    data = request.get_json()
    order_id = data['order_id']
    payment_id = data['payment_id']
    signature = data['signature']

    # Verify payment signature
    try:
        razorpay_client.utility.verify_payment_signature({
            'razorpay_order_id': order_id,
            'razorpay_payment_id': payment_id,
            'razorpay_signature': signature
        })
    except razorpay.errors.SignatureVerificationError:
        return jsonify({"message": "Payment verification failed"}), 400

    try:
        # Fetch payment record from the database
        payment = Payment.query.filter_by(order_id=order_id).first()

        if not payment:
            return jsonify({"message": "Payment record not found"}), 404

        # Update payment details in the database
        payment.payment_id = payment_id
        payment.status = 'paid'
        db.session.commit()

        # Update auction status if necessary
        auction = Auction.query.get(payment.auction_id)
        if auction:
            auction.status = 'closed'
            db.session.commit()

        return jsonify({
            "message": "Payment verified successfully",
            "order_id": order_id,
            "payment_id": payment_id
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"message": "Error updating payment or auction status", "error": str(e)}), 500

