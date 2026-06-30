function extractTrackId(url) {
    const match = url.match(/track\/([a-zA-Z0-9]+)/);

    if (!match) {
        return null;
    }

    return match[1];
}

console.log(
    extractTrackId(
        "https://open.spotify.com/track/4WNcduiCmDNfmTEz7JvmLv"
    )
);