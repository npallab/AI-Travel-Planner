from flask import Flask, request, jsonify, render_template
from static.server import run_agent
app = Flask(__name__)
@app.route('/', methods=['GET'])
def index():
    return render_template('index.html')
@app.route('/api', methods=['GET', 'POST'])
def generate_itinerary():
    if request.method == 'POST':
        data = request.get_json()
        place = data.get('place')
        days = data.get('days')
        price_range = data.get('price_range')
        currency = data.get('currency')
        theme = data.get('theme')
        input_data=f"Place: {place}\nDays: {days}\nPrice Range: {price_range}\nCurrency: {currency}\nTheme: {theme}"
        result = run_agent(input_data)
        return jsonify(result)
    

if __name__ == '__main__':
    app.run(debug=True)
