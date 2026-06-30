const searchBtn = document.getElementById("searchBtn");

searchBtn.addEventListener("click", () => {

    const spotifyUrl = document.getElementById("spotifyLink").value;

    const trackId = extractTrackId(spotifyUrl);

    if (!trackId) {
        alert("Please enter a valid Spotify Track URL");
        return;
    }

    localStorage.setItem("trackId", trackId);

    window.location.href = "loading.html";

});