from flask import Blueprint, request, jsonify
import requests

fb_routes = Blueprint('fb_routes', __name__)

# Facebook App Configuration
FB_APP_ID = '1066714861649773'
FB_APP_SECRET = '024604a249fb9bab7268fadd2de07f6b'
FB_API_VERSION = 'v18.0'
FB_REDIRECT_URI = 'http://localhost:5173/callback'  # React frontend callback

# # Your hardcoded access token (for testing)
# HARDCODED_ACCESS_TOKEN = 'EAAQeWdndF8MBPFdCKVDdMKHHicmGr1wEly7MQrgS9QwCZBd2muLGtI1qPdt2T5IZA7I2SrcYUr3mOF9b0PaI7Tpej0oHYg4NtSPWWZCHGYheA3PGbQYwJ7ZCe3MceRFLkUrpHVYVFfPltj2RYpOPDgZAeFcOd9JNaJAr0KNk9414fOQKVh9ZCPLB8auFUq'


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

    # Override with your fixed access token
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
        pages_response.raise_for_status()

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
                continue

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
    message = data.get('message')
    image_url = data.get('image_url')
    pages = data.get('pages', [])
    instagrams = data.get('instagram_accounts', [])
    
    # Support both single destination_id and array of destination_ids
    destination_ids = data.get('destination_ids', [])
    single_destination_id = data.get('destination_id')
    
    if single_destination_id and not destination_ids:
        destination_ids = [single_destination_id]
    
    if not destination_ids:
        return jsonify({'error': 'No destination IDs provided'}), 400
    
    # Check if pages and instagrams are properly formatted
    if pages and isinstance(pages[0], str):
        # Convert string IDs to dictionary format
        pages = [{'id': p, 'access_token': data.get('access_token')} for p in pages]
    
    if instagrams and isinstance(instagrams[0], str):
        # Convert string IDs to dictionary format
        instagrams = [{'id': ig, 'access_token': data.get('access_token')} for ig in instagrams]

    page_map = {p['id']: p for p in pages}
    ig_map = {ig['id']: ig for ig in instagrams}
    
    results = []
    
    for destination_id in destination_ids:
        try:
            if destination_id in page_map:
                page = page_map[destination_id]
                
                # Check if image_url is provided
                if image_url:
                    # Handle Cloudinary URL conversion if needed
                    processed_image_url = image_url
                    if 'localhost' in image_url and 'product_' in image_url:
                        # Extract the Cloudinary public_id from the URL
                        public_id = image_url.split('/')[-1]  # Gets 'product_078d48388e6a4f76bd21082297fbe02a'
                        # Construct the direct Cloudinary URL
                        processed_image_url = f"https://res.cloudinary.com/dzqqoohu1/image/upload/{public_id}"
                        print(f"Converted to Cloudinary URL: {processed_image_url}")
                    
                    # Post with image to Facebook
                    post_url = f"https://graph.facebook.com/{FB_API_VERSION}/{destination_id[5:]}/photos"
                    post_response = requests.post(post_url, data={
                        'url': processed_image_url,
                        'message': message,
                        'access_token': page['access_token']
                    })
                else:
                    # Text-only post
                    post_url = f"https://graph.facebook.com/{FB_API_VERSION}/{destination_id[5:]}/feed"
                    post_response = requests.post(post_url, data={
                        'message': message,
                        'access_token': page['access_token']
                    })
                
                results.append({
                    'destination_id': destination_id,
                    'success': True,
                    'response': post_response.json()
                })

            elif destination_id in ig_map:
                ig = ig_map[destination_id]
                creation_url = f"https://graph.facebook.com/{FB_API_VERSION}/{destination_id[3:]}/media"
                
                # Process image URL for Instagram
                processed_image_url = image_url
                if image_url and 'localhost' in image_url and 'product_' in image_url:
                    public_id = image_url.split('/')[-1]
                    processed_image_url = f"https://res.cloudinary.com/dzqqoohu1/image/upload/{public_id}"
                    print(f"Converted to Cloudinary URL: {processed_image_url}")
                
                creation_resp = requests.post(creation_url, data={
                    'image_url': processed_image_url,
                    'caption': message,
                    'access_token': ig['access_token']
                }).json()
                
                if 'id' not in creation_resp:
                    results.append({
                        'destination_id': destination_id,
                        'success': False,
                        'error': 'Failed to create IG media',
                        'details': creation_resp
                    })
                    continue

                publish_url = f"https://graph.facebook.com/{FB_API_VERSION}/{destination_id[3:]}/media_publish"
                publish_resp = requests.post(publish_url, data={
                    'creation_id': creation_resp['id'],
                    'access_token': ig['access_token']
                })
                
                results.append({
                    'destination_id': destination_id,
                    'success': True,
                    'response': publish_resp.json()
                })
            else:
                results.append({
                    'destination_id': destination_id,
                    'success': False,
                    'error': 'Invalid destination ID'
                })
        except Exception as e:
            results.append({
                'destination_id': destination_id,
                'success': False,
                'error': str(e)
            })
    
    return jsonify({
        'results': results,
        'overall_success': any(r['success'] for r in results)
    })
