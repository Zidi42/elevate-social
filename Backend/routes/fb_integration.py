from flask import Blueprint, request, jsonify
import requests

fb_routes = Blueprint('fb_routes', __name__)

# Facebook App Configuration
FB_APP_ID = '514790294904367'
FB_APP_SECRET = '7e02ef1ebe5a4efebf4e76878abd3b92'
FB_API_VERSION = 'v18.0'
FB_REDIRECT_URI = 'http://localhost:5173/callback'  # React frontend callback


def get_access_token_from_header():
    auth_header = request.headers.get('Authorization', '')
    if auth_header.startswith('Bearer '):
        return auth_header[7:]
    return None


@fb_routes.route('/api/auth/facebook')
def facebook_auth():
    fb_login_url = (
        f"https://www.facebook.com/{FB_API_VERSION}/dialog/oauth"
        f"?client_id={FB_APP_ID}"
        f"&redirect_uri={FB_REDIRECT_URI}"
        f"&scope=pages_manage_posts,pages_read_engagement,pages_show_list,"
        f"instagram_basic,instagram_content_publish"
    )
    return jsonify({'auth_url': fb_login_url})

@fb_routes.route('/api/auth/callback')
def facebook_callback():
    code = request.args.get('code')
    if not code:
        return jsonify({'error': 'Missing code parameter'}), 400

    token_url = f"https://graph.facebook.com/{FB_API_VERSION}/oauth/access_token"
    params = {
        'client_id': FB_APP_ID,
        'redirect_uri': FB_REDIRECT_URI,
        'client_secret': FB_APP_SECRET,
        'code': code
    }

    response = requests.get(token_url, params=params)
    data = response.json()

    if 'access_token' not in data:
        return jsonify({'error': 'Failed to get access token', 'details': data}), 400

    access_token = data['access_token']

    # Fetch Facebook Pages
    pages_url = f"https://graph.facebook.com/{FB_API_VERSION}/me/accounts"
    pages_response = requests.get(pages_url, params={'access_token': access_token})
    pages_data = pages_response.json()

    pages = []
    instagrams = []

    if 'data' in pages_data:
        for p in pages_data['data']:
            page_info = {
                'id': f"page_{p['id']}",
                'name': p['name'],
                'access_token': p['access_token']
            }
            pages.append(page_info)

            # Fetch Instagram business account
            ig_url = f"https://graph.facebook.com/{FB_API_VERSION}/{p['id']}"
            ig_resp = requests.get(ig_url, params={
                'fields': 'instagram_business_account',
                'access_token': p['access_token']
            })
            ig_data = ig_resp.json()

            if 'instagram_business_account' in ig_data:
                instagrams.append({
                    'id': f"ig_{ig_data['instagram_business_account']['id']}",
                    'name': p['name'],
                    'access_token': p['access_token']
                })

    return jsonify({
        'access_token': access_token,
        'pages': pages,
        'instagram_accounts': instagrams
    })

@fb_routes.route('/api/pages', methods=['GET'])
def get_pages():
    access_token = get_access_token_from_header()
    if not access_token:
        return jsonify({'error': 'Not authenticated'}), 401

    try:
        # Get Facebook Pages
        pages_url = f"https://graph.facebook.com/{FB_API_VERSION}/me/accounts"
        pages_response = requests.get(pages_url, params={'access_token': access_token})
        pages_response.raise_for_status()  # Raises error for bad status codes

        pages_data = pages_response.json()
        if 'error' in pages_data:
            return jsonify({'error': pages_data['error']['message']}), 400

        pages = [
            {
                'id': f"page_{p['id']}",
                'name': p['name'],
                'access_token': p['access_token']
            }
            for p in pages_data.get('data', [])
        ]

        # Get Instagram Business Accounts
        instagrams = []
        for page in pages:
            page_id = page['id'].split('_')[1]
            ig_url = f"https://graph.facebook.com/{FB_API_VERSION}/{page_id}"
            ig_resp = requests.get(ig_url, params={
                'fields': 'instagram_business_account',
                'access_token': page['access_token']
            })
            ig_resp.raise_for_status()
            ig_data = ig_resp.json()

            if 'error' in ig_data:
                continue  # Skip pages with errors

            if 'instagram_business_account' in ig_data:
                instagrams.append({
                    'id': f"ig_{ig_data['instagram_business_account']['id']}",
                    'name': page['name'],
                    'access_token': page['access_token']
                })

        return jsonify({'pages': pages, 'instagram_accounts': instagrams})

    except requests.exceptions.HTTPError as http_err:
        return jsonify({'error': f'HTTP error: {str(http_err)}'}), 400
    except requests.exceptions.RequestException as req_err:
        return jsonify({'error': f'Request error: {str(req_err)}'}), 500
    except Exception as e:
        return jsonify({'error': f'Unexpected error: {str(e)}'}), 500


@fb_routes.route('/api/post', methods=['POST'])
def create_post():
    data = request.json
    destination_id = data.get('destination_id')
    message = data.get('message')
    image_url = data.get('image_url')
    pages = data.get('pages', [])
    instagrams = data.get('instagram_accounts', [])

    page_map = {p['id']: p for p in pages}
    ig_map = {ig['id']: ig for ig in instagrams}

    if destination_id in page_map:
        # Post to Facebook Page
        page = page_map[destination_id]
        post_url = f"https://graph.facebook.com/{FB_API_VERSION}/{destination_id[5:]}/feed"
        post_response = requests.post(post_url, data={
            'message': message,
            'access_token': page['access_token']
        })
        return jsonify(post_response.json())

    elif destination_id in ig_map:
        # Post to Instagram
        ig = ig_map[destination_id]
        creation_url = f"https://graph.facebook.com/{FB_API_VERSION}/{destination_id[3:]}/media"
        creation_resp = requests.post(creation_url, data={
            'image_url': image_url,
            'caption': message,
            'access_token': ig['access_token']
        }).json()

        if 'id' not in creation_resp:
            return jsonify({'error': 'Failed to create IG media', 'details': creation_resp}), 400

        publish_url = f"https://graph.facebook.com/{FB_API_VERSION}/{destination_id[3:]}/media_publish"
        publish_resp = requests.post(publish_url, data={
            'creation_id': creation_resp['id'],
            'access_token': ig['access_token']
        })
        return jsonify(publish_resp.json())

    return jsonify({'error': 'Invalid destination ID'}), 400