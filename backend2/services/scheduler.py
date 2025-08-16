# scheduler.py (updated)
from apscheduler.schedulers.background import BackgroundScheduler # type: ignore
from datetime import datetime
from config.dbconfig import db
import requests

def upload_post(post):
    """Actually post to social media platforms"""
    try:
        current_time = datetime.utcnow()
        
        for platform in post['platforms']:
            if platform == 'facebook':
                # Find Facebook access token for this user
                # In a real app, you would store this securely in your database
                account = db.user_connections.find_one({
                    'user_email': post['user_email'],
                    'platform': 'facebook'
                })
                
                if account:
                    # Post to Facebook
                    post_url = f"https://graph.facebook.com/{FB_API_VERSION}/{account['page_id']}/feed"
                    payload = {
                        'message': post['content'],
                        'access_token': account['access_token']
                    }
                    
                    if 'image_url' in post:
                        payload['url'] = post['image_url']
                    
                    response = requests.post(post_url, data=payload)
                    response.raise_for_status()
                    
            elif platform == 'instagram':
                # Find Instagram access token for this user
                account = db.user_connections.find_one({
                    'user_email': post['user_email'],
                    'platform': 'instagram'
                })
                
                if account and 'image_url' in post:
                    # Create media container
                    create_url = f"https://graph.facebook.com/{FB_API_VERSION}/{account['ig_user_id']}/media"
                    payload = {
                        'image_url': post['image_url'],
                        'caption': post['content'],
                        'access_token': account['access_token']
                    }
                    
                    create_response = requests.post(create_url, data=payload)
                    create_response.raise_for_status()
                    create_data = create_response.json()
                    
                    if 'id' in create_data:
                        # Publish media
                        publish_url = f"https://graph.facebook.com/{FB_API_VERSION}/{account['ig_user_id']}/media_publish"
                        publish_response = requests.post(publish_url, data={
                            'creation_id': create_data['id'],
                            'access_token': account['access_token']
                        })
                        publish_response.raise_for_status()
        
        # Update post status
        db.scheduled_posts.update_one(
            {'_id': post['_id']},
            {'$set': {
                'status': 'posted',
                'posted_at': current_time,
                'updated_at': current_time
            }}
        )
        
    except Exception as e:
        print(f"Error posting content: {str(e)}")
        db.scheduled_posts.update_one(
            {'_id': post['_id']},
            {'$set': {
                'status': 'failed',
                'error': str(e),
                'updated_at': datetime.utcnow()
            }}
        )

def check_scheduled_posts():
    """Check for posts that are due to be published"""
    current_time = datetime.utcnow()
    
    # Find posts where scheduled_time is <= current time and status is 'scheduled'
    posts_to_upload = db.scheduled_posts.find({
        "scheduled_time": {"$lte": current_time},
        "status": "scheduled"
    })
    
    for post in posts_to_upload:
        upload_post(post)

# Start scheduler to check every minute
scheduler = BackgroundScheduler()
scheduler.add_job(func=check_scheduled_posts, trigger="interval", minutes=1)
scheduler.start()