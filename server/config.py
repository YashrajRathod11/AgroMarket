class Config:
    SECRET_KEY = "your_secret_key"
    SQLALCHEMY_DATABASE_URI = "mysql+pymysql://root:manager@localhost/agromarket"
    SQLALCHEMY_TRACK_MODIFICATIONS = False


    # Email configurations for OTP
    MAIL_SERVER = 'smartauction.projectstore.vip'
    MAIL_PORT = 587
    MAIL_USE_TLS = True
    MAIL_USERNAME = 'otp@smartauction.projectstore.vip'
    MAIL_PASSWORD = '&k7N3p]&%h5s'
    MAIL_DEBUG = True


# Razorpay configuration
    RAZORPAY_KEY_ID = "rzp_test_5S90gWDttT4tIX"
    RAZORPAY_KEY_SECRET = "Uhekwenc4OyZhikQhzE9KgDk"