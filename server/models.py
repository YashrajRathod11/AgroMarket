from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)  # Add email field
    role = db.Column(db.String(10), nullable=False)  # Either 'buyer' or 'seller'
    is_verified = db.Column(db.Boolean, default=False)  # Field to track email verification
    name = db.Column(db.String(100), nullable=False)  # New field
    address = db.Column(db.String(255), nullable=True)  # New field
    mobile_number = db.Column(db.String(15), nullable=False)  # New field

class Auction(db.Model):
    __tablename__ = 'auctions'
    id = db.Column(db.Integer, primary_key=True)
    item_name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=True)
    starting_price = db.Column(db.Float, nullable=False)
    seller_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    start_date = db.Column(db.DateTime, default=datetime.utcnow)
    end_date = db.Column(db.DateTime, nullable=False)
    status = db.Column(db.String(10), default='open')  # open, closed
    image_path = db.Column(db.String(255), nullable=True)  # Path to the image
    bid_lock = db.Column(db.Integer, db.ForeignKey('bids.id'), nullable=True)  # Locked bid ID


class Bid(db.Model):
    __tablename__ = 'bids'
    id = db.Column(db.Integer, primary_key=True)
    auction_id = db.Column(db.Integer, db.ForeignKey('auctions.id'), nullable=False)
    bidder_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    bid_amount = db.Column(db.Float, nullable=False)
    bid_time = db.Column(db.DateTime, default=datetime.utcnow)


from datetime import datetime, timedelta
import random

class OTP(db.Model):
    __tablename__ = 'otps'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    otp_code = db.Column(db.String(6), nullable=False)
    expiration = db.Column(db.DateTime, nullable=False)

    @staticmethod
    def generate_otp():
        return str(random.randint(100000, 999999))

    @staticmethod
    def create_otp(user_id):
        otp_code = OTP.generate_otp()
        expiration = datetime.utcnow() + timedelta(minutes=10)  # OTP valid for 10 minutes
        otp = OTP(user_id=user_id, otp_code=otp_code, expiration=expiration)
        db.session.add(otp)
        db.session.commit()
        return otp_code


class Payment(db.Model):
    __tablename__ = 'payments'
    id = db.Column(db.Integer, primary_key=True)
    auction_id = db.Column(db.Integer, db.ForeignKey('auctions.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)  # Buyer (highest bidder)
    order_id = db.Column(db.String(100), nullable=False)  # Razorpay order ID
    payment_id = db.Column(db.String(100), nullable=True)  # Razorpay payment ID
    amount = db.Column(db.Float, nullable=False)  # Final bid amount
    currency = db.Column(db.String(10), default='INR')
    status = db.Column(db.String(20), default='created')  # 'created', 'paid', 'failed'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
