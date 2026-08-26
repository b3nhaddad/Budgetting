import io

import matplotlib
matplotlib.use('Agg')  # no display available in a Cloud Functions container
import matplotlib.pyplot as plt

from flask import Blueprint, Response, jsonify, request

graph_bp = Blueprint('graph', __name__)

def interpolate(hex2: str, hex1: str) -> str:
    h1 = hex1.lstrip('#')
    h2 = hex2.lstrip('#')
    rgb1 = tuple(int(h1[i:i + 2], 16) for i in (0, 2, 4))
    rgb2 = tuple(int(h2[i:i + 2], 16) for i in (0, 2, 4))
    t = 0.5
    res_rgb = tuple(
        round(c1 + (c2 - c1) * t)
        for c1, c2 in zip(rgb1, rgb2)
    )
    # Convert back to HEX format string
    return '#{:02X}{:02X}{:02X}'.format(*res_rgb)

def custom_colors(catagories_size: int) -> list:
    colors = ['#FF0000', '#00FF00', '#0000FF']  # rgb
    if not catagories_size > 3:
        return colors[:catagories_size]

    for i in range(3, catagories_size):
        # three default colors
        index_rgb = i % 3

        rgb_color = colors[index_rgb]

        previous_color = colors[i - 1]

        colors.append(interpolate(previous_color, rgb_color))

    return colors




def create_pi_graph(json_data) -> bytes:
    categories = json_data['catagories']
    proportions = json_data['proportions']

    custom_colors_list = custom_colors(len(categories))

    size = max(4, len(categories))
    fig = plt.figure(figsize=(size, size))
    plt.pie(
        proportions,
        labels=categories,
        colors=custom_colors_list,
        autopct='%1.1f%%',  # Format to show percentages
        startangle=140,  # Rotate start angle
        shadow=True  # Add a 3D shadow effect
    )

    buffer = io.BytesIO()
    fig.savefig(buffer, format='png', bbox_inches='tight')
    plt.close(fig)
    buffer.seek(0)
    return buffer.getvalue()


@graph_bp.route('/budget', methods=['POST'])
def budget():
    request_json = request.get_json(force=True)

    if not request_json or 'catagories' not in request_json or 'proportions' not in request_json:
        return jsonify({'error': "Request must include 'catagories' and 'proportions'"}), 400

    categories = request_json['catagories']
    proportions = request_json['proportions']
    if not categories or len(categories) != len(proportions):
        return jsonify({'error': "'catagories' and 'proportions' must be non-empty and the same length"}), 400

    png_bytes = create_pi_graph(request_json)
    return Response(png_bytes, mimetype='image/png')
