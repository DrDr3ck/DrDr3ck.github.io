import requests
from bs4 import BeautifulSoup
import codecs

# List of board games to search for
board_games = [
    "Papyoo",
    "Les aventuriers du rail Paris",
    "Love letters"
]

# Base YouTube search URL for Ludochrono
base_url = "https://www.youtube.com/results?search_query=Ludochrono+"

# Dictionary to store the first URL for each game
results = {}

for game in board_games:
    search_url = base_url + "+".join(game.split())
    response = requests.get(search_url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"})
    soup = BeautifulSoup(response.text, 'html.parser')

    # Find the first video link
    for script in soup.find_all("script"):
        if "watch?v=" in script.text:
            start = script.text.find("/watch?v=")
            end = script.text.find("\"", start)
            video_url = "https://www.youtube.com" + script.text[start:end]
            # Decode Unicode escape sequences like \u0026
            video_url = codecs.decode(video_url, 'unicode_escape')
            # Remove any trailing parameters like &pp=...
            video_url = video_url.split("&")[0]
            results[game] = video_url
            break

# Save results to a file
with open("ludochrono_results.txt", "w") as file:
    for game, url in results.items():
        file.write(f"{game}: {url}\n")

print("Search completed. Results saved to ludochrono_results.txt.")