from flask import Flask, render_template, jsonify
import requests

app = Flask(__name__)

# Open Food Facts API URL
OPENFOOD_API = "https://world.openfoodfacts.org/api/v0/product/{}.json"


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/product/<barcode>")
def product(barcode):
    try:
        print("📦 Barcode received:", barcode)

        # Build API URL
        url = OPENFOOD_API.format(barcode)
        print("🌐 Requesting:", url)

        # IMPORTANT: Add headers to avoid 403 block
        headers = {
            "User-Agent": "AllergyScannerApp/1.0"
        }

        # Send request
        response = requests.get(url, headers=headers, timeout=10)
        print("🔎 Status code:", response.status_code)

        # If API request failed
        if response.status_code != 200:
            return jsonify({
                "error": f"API request failed (status {response.status_code})"
            }), 500

        # Parse response
        data = response.json()
        print("📊 API status:", data.get("status"))

        # If product not found
        if data.get("status") != 1:
            return jsonify({
                "error": "Product not found in database",
                "barcode": barcode
            }), 404

        product_data = data.get("product", {})

        return jsonify({
            "name": product_data.get("product_name", "Unknown"),
            "ingredients": product_data.get("ingredients_text", "No ingredients listed")
        })

    except Exception as e:
        print("❌ ERROR:", str(e))
        return jsonify({"error": "Server error"}), 500


if __name__ == "__main__":
    app.run(debug=True