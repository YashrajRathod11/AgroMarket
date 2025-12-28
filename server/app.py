from datetime import datetime

from flask import Flask, request, jsonify
import jwt

from config import Config
from models import db, Auction, Bid
from flask_cors import CORS
from flask_mail import Mail, Message
from routes.auth_routes import auth_bp
from routes.auction_routes import auction_bp
from routes.bid_routes import bid_bp
from routes.payment_routes import payment_bp
from flask_socketio import SocketIO, emit, join_room, leave_room

app = Flask(__name__)
app.config.from_object(Config)
CORS(app, resources={r"/*": {"origins": "*"}}, supports_credentials=True)
socketio = SocketIO(app, cors_allowed_origins="*")

@app.after_request
def add_cors_headers(response):
    """
    Ensure all responses have the necessary CORS headers.
    """
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    return response

# Initialize extensions
db.init_app(app)
mail = Mail(app)

with app.app_context():
    db.create_all()

    app.config['UPLOAD_FOLDER'] = 'static/uploads'


app.register_blueprint(auth_bp, url_prefix='/auth')
app.register_blueprint(auction_bp, url_prefix='/auction')
app.register_blueprint(bid_bp, url_prefix='/bid')
app.register_blueprint(payment_bp, url_prefix='/payment')

@app.route('/auctions/<int:auction_id>/bids', methods=['POST'])
def place_bid(auction_id):
    data = request.json
    bidder_id = data['bidder_id']
    bid_amount = data['bid_amount']

    # Fetch auction and check validity
    auction = Auction.query.get(auction_id)
    if not auction or auction.status != 'open' or auction.end_date < datetime.utcnow():
        return jsonify({"error": "Invalid or closed auction"}), 400

    # Get the highest existing bid for the auction
    last_bid = Bid.query.filter_by(auction_id=auction_id).order_by(Bid.bid_time.desc()).first()
    if last_bid:
        last_bid_amount = last_bid.bid_amount
    else:
        last_bid_amount = auction.starting_price

    # Ensure the bid amount is greater than or equal to the last bid or starting price
    if bid_amount < max(last_bid_amount, auction.starting_price):
        return jsonify({"error": "Bid amount must be greater than or equal to the last bid or starting price"}), 400

    # Add new bid to the database
    new_bid = Bid(auction_id=auction_id, bidder_id=bidder_id, bid_amount=bid_amount)
    db.session.add(new_bid)
    db.session.commit()

    # Notify all clients in the auction room
    socketio.emit('new_bid', {
        'auction_id': auction_id,
        'bidder_id': bidder_id,
        'bid_amount': bid_amount,
        'bid_time': new_bid.bid_time.isoformat()
    }, room=f'auction_{auction_id}')

    return jsonify({"message": "Bid placed successfully"}), 201


@app.route('/auction/<int:auction_id>/bids', methods=['OPTIONS'])
def auction_bids_options(auction_id):
    response = jsonify({})
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "POST, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    return response


@socketio.on('join_auction')
def on_join_auction(data):
    auction_id = data['auction_id']
    join_room(f'auction_{auction_id}')
    emit('message', {'msg': f'User joined auction {auction_id}'}, room=f'auction_{auction_id}')
    print('Client Join')

@socketio.on('leave_auction')
def on_leave_auction(data):
    auction_id = data['auction_id']
    leave_room(f'auction_{auction_id}')
    emit('message', {'msg': f'User left auction {auction_id}'}, room=f'auction_{auction_id}')

@socketio.on('disconnect')
def on_disconnect():
    print('Client disconnected')

if __name__ == "__main__":
    socketio.run(app, debug=True, host='0.0.0.0', port=5000, allow_unsafe_werkzeug=True)


