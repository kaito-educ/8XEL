8XEL Unity site

Edit data.json: paste TikTok links (or @handles) into admin, leaderboard and newMembers.
Leaderboard entries can be {"link": "...", "videos": 10}.

Deploy: put this folder on Vercel (vercel.com > Add New > Project, or "vercel" in a terminal).
The /api/tiktok function fills in profile pictures and follower, like and upload counts.
Opened as a plain file, the page still works but shows initials and dashes.
