import requests  # type: ignore
from models.scheduled_post_model import get_due_posts, mark_post_as
from datetime import datetime
from flask import current_app  # type: ignore

FB_API_VERSION = 'v18.0'

def execute_scheduled_posts():
    posts = get_due_posts()
    for post in posts:
        try:
            destination_id = post['destination_id']
            message = post['message']
            image_url = post.get('image_url', '')
            pages = post.get('pages', [])
            instagram_accounts = post.get('instagram_accounts', [])
            email = post.get('email')

            page_map = {p['id']: p for p in pages}
            ig_map = {ig['id']: ig for ig in instagram_accounts}

            if destination_id in page_map:
                access_token = page_map[destination_id]['access_token']
                post_url = f"https://graph.facebook.com/{FB_API_VERSION}/{destination_id[5:]}/feed"

                print(f"[Scheduler] Posting to Facebook page {destination_id}: {message}")
                print(f"[Scheduler] POST URL: {post_url}")
                print(f"[Scheduler] Access Token: {access_token[:10]}...")

                res = requests.post(post_url, data={
                    'message': message,
                    'access_token': access_token
                })

                print(f"[Scheduler] Facebook response status: {res.status_code}")
                print(f"[Scheduler] Facebook response content: {res.text}")

            elif destination_id in ig_map:
                access_token = ig_map[destination_id]['access_token']
                create_url = f"https://graph.facebook.com/{FB_API_VERSION}/{destination_id[3:]}/media"

                print(f"[Scheduler] Creating IG media for {destination_id}")
                print(f"[Scheduler] POST URL: {create_url}")
                print(f"[Scheduler] Image URL: {image_url}")
                print(f"[Scheduler] Caption: {message}")
                print(f"[Scheduler] Access Token: {access_token[:10]}...")

                create_resp = requests.post(create_url, data={
                    'image_url': image_url,
                    'caption': message,
                    'access_token': access_token
                }).json()

                print(f"[Scheduler] IG media creation response: {create_resp}")

                if 'id' not in create_resp:
                    raise Exception(f"IG media creation failed: {create_resp}")

                publish_url = f"https://graph.facebook.com/{FB_API_VERSION}/{destination_id[3:]}/media_publish"
                res = requests.post(publish_url, data={
                    'creation_id': create_resp['id'],
                    'access_token': access_token
                })

                print(f"[Scheduler] IG publish response status: {res.status_code}")
                print(f"[Scheduler] IG publish response content: {res.text}")

            else:
                raise Exception("Invalid destination ID")

            if res.status_code == 200:
                mark_post_as(post['_id'], "posted")
                print(f"[Scheduler] Post {_id} marked as posted.")
            else:
                mark_post_as(post['_id'], "failed")
                print(f"[Scheduler] Post {_id} marked as failed.")

        except Exception as e:
            mark_post_as(post['_id'], "failed")
            print(f"[Scheduler] Post Failed: {str(e)}")
