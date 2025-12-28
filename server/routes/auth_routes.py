from flask import Blueprint, request, jsonify
from models import db, User, OTP
from flask_mail import Mail, Message
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
import datetime

auth_bp = Blueprint('auth', __name__)
mail = Mail()


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data['username']
    password = data['password']
    email = data['email']
    role = data['role']
    name = data['name']
    address = data.get('address')  # Address can be optional
    mobile_number = data['mobile_number']

    # Check if username or email already exists
    if User.query.filter_by(username=username).first() or User.query.filter_by(email=email).first():
        return jsonify({"message": "Username or email already exists"}), 400

    hashed_password = generate_password_hash(password)
    new_user = User(
        username=username,
        password=hashed_password,
        email=email,
        role=role,
        name=name,
        address=address,
        mobile_number=mobile_number,
        is_verified=False
    )
    db.session.add(new_user)
    db.session.commit()

    # Generate and send OTP for email verification
    otp_code = OTP.create_otp(new_user.id)
    send_otp_email(email, otp_code)

    return jsonify(
        {"message": "User registered successfully. Please verify your email with the OTP sent to your email."}), 201


@auth_bp.route('/verify_otp', methods=['POST'])
def verify_otp():
    data = request.get_json()
    username = data['username']
    otp_code = data['otp_code']

    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({"message": "User not found"}), 404

    otp_record = OTP.query.filter_by(user_id=user.id, otp_code=otp_code).first()
    if not otp_record or otp_record.expiration < datetime.datetime.utcnow():
        return jsonify({"message": "Invalid or expired OTP"}), 400

    user.is_verified = True
    db.session.delete(otp_record)
    db.session.commit()

    return jsonify({"message": "Email verified successfully"}), 200


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data['username']
    password = data['password']
    user = User.query.filter_by(username=username).first()

    if not user or not check_password_hash(user.password, password):
        return jsonify({"message": "Invalid credentials"}), 401

    if not user.is_verified:
        return jsonify({"message": "Please verify your email before logging in."}), 403

    token = jwt.encode({
        'user_id': user.id,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }, 'your_secret_key')
    return jsonify({"token": token, "role": user.role , "id" : user.id }), 200

@auth_bp.route('/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404

    user_data = {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "role": user.role,
        "is_verified": user.is_verified,
        "name": user.name,
        "address": user.address,
        "mobile_number": user.mobile_number
    }
    return jsonify(user_data), 200

def send_otp_email(email, otp_code):
    # Set the sender with a display name
    msg = Message(
        'Your OTP Code',
        sender=('AgroMarket', 'otp@smartauction.projectstore.vip'),  # Display name and email
        recipients=[email]
    )
    msg.body = f'Your OTP code is {otp_code}. It is valid for 10 minutes.'
    mail.send(msg)
