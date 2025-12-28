from flask import Blueprint, request, jsonify
from sqlalchemy.exc import SQLAlchemyError

from models import db, Auction, Bid, User
from datetime import datetime
import jwt

bid_bp = Blueprint('bid', __name__)

@bid_bp.route('/<int:auction_id>/bids', methods=['GET'])
def get_bids_by_auction(auction_id):
    """
    Fetch all bids for a specific auction by auction_id,
    including bidder name and auction details.
    """
    try:
        # Fetch auction details
        auction = Auction.query.get(auction_id)
        if not auction:
            return jsonify({"error": "Auction not found"}), 404

        # Query all bids for the given auction_id
        bids = Bid.query.filter_by(auction_id=auction_id).order_by(Bid.bid_amount.desc()).all()

        # Serialize bids data along with related auction and user data
        bid_list = []
        for bid in bids:
            bidder = User.query.get(bid.bidder_id)
            bid_list.append({
                "id": bid.id,
                "auction_id": bid.auction_id,
                "bidder_id": bid.bidder_id,
                "bidder_name": bidder.name if bidder else "Unknown",
                "bid_amount": bid.bid_amount,
                "bid_time": bid.bid_time.isoformat(),
                "auction_item_name": auction.item_name,
                "auction_description": auction.description
            })

        # Return serialized bids
        return jsonify({
            "auction": {
                "id": auction.id,
                "item_name": auction.item_name,
                "description": auction.description,
                "starting_price": auction.starting_price,
                "status": auction.status,
                "start_date": auction.start_date.isoformat(),
                "end_date": auction.end_date.isoformat(),
            },
            "bids": bid_list
        }), 200

    except Exception as e:
        return jsonify({"error": "An error occurred while fetching bids", "details": str(e)}), 500



@bid_bp.route('/lock_bid', methods=['POST'])
def lock_bid():
    try:
        data = request.get_json()
        auction_id = data.get('auction_id')
        bid_id = data.get('bid_id')
        seller_id = data.get('seller_id')

        auction = Auction.query.filter_by(id=auction_id, seller_id=seller_id).first()

        if not auction:
            return jsonify({'error': 'Auction not found or unauthorized'}), 404

        if auction.status != 'open':
            return jsonify({'error': 'Auction is not open'}), 400

        bid = Bid.query.filter_by(id=bid_id, auction_id=auction_id).first()

        if not bid:
            return jsonify({'error': 'Bid not found'}), 404

        auction.bid_lock = bid.id
        db.session.commit()

        return jsonify({'message': 'Bid locked successfully'}), 200

    except SQLAlchemyError as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# @bid_bp.route('/place_bid', methods=['POST'])
# def place_bid():
#     data = request.get_json()
#     token = request.headers.get('Authorization').split()[1]
#     decoded = jwt.decode(token, 'your_secret_key', algorithms=["HS256"])
#     bidder_id = decoded['user_id']
#
#     auction = Auction.query.get(data['auction_id'])
#     if auction.status != 'open':
#         return jsonify({"message": "Auction is closed"}), 400
#
#     highest_bid = Bid.query.filter_by(auction_id=auction.id).order_by(Bid.bid_amount.desc()).first()
#     if highest_bid and data['bid_amount'] <= highest_bid.bid_amount:
#         return jsonify({"message": "Bid amount must be higher than the current highest bid"}), 400
#
#     new_bid = Bid(
#         auction_id=auction.id,
#         bidder_id=bidder_id,
#         bid_amount=data['bid_amount']
#     )
#     db.session.add(new_bid)
#     db.session.commit()
#
#     # Notify all clients in the auction room
#     # socketio.emit('new_bid', {
#     #     'auction_id': data['auction_id'],
#     #     'bidder_id': bidder_id,
#     #     'bid_amount': data['bid_amount'],
#     #     'bid_time': new_bid.bid_time.isoformat()
#     # }, room=f'auction_{data['auction_id']}')
#
#     return jsonify({"message": "Bid placed successfully"}), 201
