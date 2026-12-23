import os

os.environ["SKIP_DB_CREATE_ALL"] = "1"

from app import app

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite://"
app.config["TESTING"] = True


def test_homepage():
    client = app.test_client()

    response = client.get("/")

    assert response.status_code == 200

    assert response.get_json() == {
        "message": "Welcome to Zepto Clone API",
        "status": "successful"
    }