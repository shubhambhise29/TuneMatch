const songData = JSON.parse(
    localStorage.getItem("songData")
);

let searches =
    JSON.parse(
        localStorage.getItem(
            "recentSearches"
        )
    ) || [];

/* CURRENT SONG */

document.getElementById(
    "albumImage"
).src = songData.albumImage;

document.getElementById(
    "trackName"
).textContent = songData.trackName;

document.getElementById(
    "artistName"
).textContent = songData.artistName;

document.getElementById(
    "popularity"
).textContent =
    `Popularity: ${songData.popularity}`;

const currentMinutes =
    Math.floor(
        songData.durationMs / 60000
    );

const currentSeconds =
    Math.floor(
        (songData.durationMs % 60000)
        / 1000
    );

document.getElementById(
    "duration"
).textContent =
    `Duration: ${currentMinutes}:${currentSeconds
        .toString()
        .padStart(2, "0")}`;

/* TOP GENRES */

const genreTags =
    document.getElementById(
        "genreTags"
    );

songData.genres
    .slice(0, 5)
    .forEach(genre => {

        genreTags.innerHTML += `
            <span>${genre}</span>
        `;

    });

/* SIMILAR ARTISTS */

const artistsGrid =
    document.getElementById(
        "artistsGrid"
    );

songData.similarArtists
    .slice(0, 5)
    .forEach(artist => {

        artistsGrid.innerHTML += `
            <div class="artist-card">

                ${artist.name}

            </div>
        `;

    });

/* RELATED GENRES */

const genresContainer =
    document.getElementById(
        "genresContainer"
    );

songData.genres.forEach(
    genre => {

        genresContainer.innerHTML += `
            <span>${genre}</span>
        `;

    }
);

// ======================
// RELATED SONGS
// ======================

const relatedSongsGrid =
    document.getElementById(
        "relatedSongsGrid"
    );

// Skeleton Loader

relatedSongsGrid.innerHTML = `

    <div class="skeleton-card">

        <div class="skeleton-image"></div>

        <div class="skeleton-line medium"></div>

        <div class="skeleton-line short"></div>

    </div>

    <div class="skeleton-card">

        <div class="skeleton-image"></div>

        <div class="skeleton-line medium"></div>

        <div class="skeleton-line short"></div>

    </div>

    <div class="skeleton-card">

        <div class="skeleton-image"></div>

        <div class="skeleton-line medium"></div>

        <div class="skeleton-line short"></div>

    </div>

    <div class="skeleton-card">

        <div class="skeleton-image"></div>

        <div class="skeleton-line medium"></div>

        <div class="skeleton-line short"></div>

    </div>

`;

async function loadRelatedSongs() {

    try {

        const relatedTracksResponse =
            await fetch(

                `https://ws.audioscrobbler.com/2.0/?method=track.getsimilar&artist=${encodeURIComponent(
                    songData.artistName
                )}&track=${encodeURIComponent(
                    songData.trackName
                )}&api_key=${LASTFM_API_KEY}&format=json`

            );

        const relatedTracksData =
            await relatedTracksResponse.json();

        const similarTracks =
            relatedTracksData
                .similartracks?.track || [];

        const relatedTracks = [];

        for (
            const song of similarTracks.slice(0, 4)
        ) {

            try {

                const spotifySearchResponse =
                    await fetch(

                        `https://spotify81.p.rapidapi.com/search/?q=${encodeURIComponent(
                            `${song.name} ${song.artist.name}`
                        )}&type=tracks&offset=0&limit=1&numberOfTopResults=1`,

                        {

                            method: "GET",

                            headers: {

                                "X-RapidAPI-Key":
                                    RAPID_API_KEY,

                                "X-RapidAPI-Host":
                                    RAPID_API_HOST

                            }

                        }

                    );

                const spotifySearchData =
                    await spotifySearchResponse.json();

                const spotifyTrack =

                    spotifySearchData.tracks?.[0]?.data ||

                    spotifySearchData.tracks?.items?.[0]?.data;

                if (
                    !spotifyTrack ||
                    !spotifyTrack.artists ||
                    !spotifyTrack.artists.items ||
                    !spotifyTrack.albumOfTrack ||
                    !spotifyTrack.duration
                ) {
                    continue;
                }

                relatedTracks.push({

                    trackId:
                        spotifyTrack.id,

                    name:
                        spotifyTrack.name,

                    artist:
                        spotifyTrack.artists.items[0].profile.name,

                    image:
                        spotifyTrack.albumOfTrack.coverArt.sources[0].url,

                    durationMs:
                        spotifyTrack.duration.totalMilliseconds

                });

            }

            catch (err) {

                console.log(err);

            }

        }

        relatedSongsGrid.innerHTML = "";

        relatedTracks.forEach(song => {

            const minutes =
                Math.floor(
                    song.durationMs / 60000
                );

            const seconds =
                Math.floor(
                    (
                        song.durationMs % 60000
                    ) / 1000
                );

            const duration =
                `${minutes}:${seconds
                    .toString()
                    .padStart(2, "0")}`;

            relatedSongsGrid.innerHTML += `

                <div
                    class="song-card"
                    data-track-id="${song.trackId}"
                >

                    <img
                        src="${song.image}"
                        class="song-cover"
                    >

                    <h5>

                        ${song.name}

                    </h5>

                    <p>

                        ${song.artist}

                    </p>

                    <span class="track-duration">

                        <i class="bi bi-clock"></i>

                        ${duration}

                    </span>

                </div>

            `;

        });

        // Make newly created cards clickable

        relatedSongsGrid
            .querySelectorAll(".song-card")
            .forEach(card => {

                card.addEventListener(
                    "click",
                    () => {

                        localStorage.setItem(
                            "trackId",
                            card.dataset.trackId
                        );

                        window.location.href =
                            "loading.html";

                    }
                );

            });

    }

    catch (err) {

        console.log(err);

        relatedSongsGrid.innerHTML = `

            <p
                style="
                    color:#94a3b8;
                    text-align:center;
                "
            >

                Unable to load recommendations.

            </p>

        `;

    }

}

loadRelatedSongs();


/* TOP TRACKS */

const songsGrid =
    document.getElementById(
        "songsGrid"
    );

songsGrid.innerHTML = `
    <div
        style="
            color:#94a3b8;
            padding:20px;
            text-align:center;
        "
    >
        Loading top tracks...
    </div>
`;

async function loadTopTracks() {

    try {

        const response =
            await fetch(
                `https://spotify81.p.rapidapi.com/artist_top_tracks?id=${songData.artistId}&market=US`,
                {
                    method: "GET",
                    headers: {
                        "X-RapidAPI-Key": RAPID_API_KEY,
                        "X-RapidAPI-Host": RAPID_API_HOST
                    }
                }
            );

        const data =
            await response.json();

        songsGrid.innerHTML = "";

        data.tracks
            .slice(0, 5)
            .forEach(song => {

                const minutes =
                    Math.floor(
                        song.duration_ms / 60000
                    );

                const seconds =
                    Math.floor(
                        (song.duration_ms % 60000) / 1000
                    );

                const duration =
                    `${minutes}:${seconds
                        .toString()
                        .padStart(2, "0")}`;

                songsGrid.innerHTML += `

                    <div
                        class="song-card"
                        data-track-id="${song.id}"
                    >

                        <img
                            src="${song.album.images[0].url}"
                            alt="${song.name}"
                            class="song-cover"
                        >

                        <h5>${song.name}</h5>

                        <p>${song.artists[0].name}</p>

                        <span class="track-duration">

                            <i class="bi bi-clock"></i>

                            ${duration}

                        </span>

                    </div>

                `;

            });

        document
            .querySelectorAll(".song-card")
            .forEach(card => {

                card.addEventListener(
                    "click",
                    () => {

                        localStorage.setItem(
                            "trackId",
                            card.dataset.trackId
                        );

                        window.location.href =
                            "loading.html";

                    }
                );

            });

    } catch {

        songsGrid.innerHTML = `
            <div
                style="
                    color:#ef4444;
                    text-align:center;
                    padding:20px;
                "
            >
                Unable to load top tracks.
            </div>
        `;

    }

}

loadTopTracks();

/* CLICKABLE TRACKS */

document
    .querySelectorAll(
        ".song-card"
    )
    .forEach(card => {

        card.addEventListener(
            "click",
            () => {

                localStorage.setItem(
                    "trackId",
                    card.dataset.trackId
                );

                window.location.href =
                    "loading.html";

            }
        );

    });

/* RECENT SEARCHES */

const searchList =
    document.getElementById(
        "searchList"
    );

searches.forEach(song => {

    searchList.innerHTML += `

        <div
            class="search-item"
            data-trackid="${song.trackId}"
        >

            <div class="search-song">

                🎵 ${song.trackName}

            </div>

            <div class="search-artist">

                ${song.artistName}

            </div>

        </div>

    `;

});

/* CLICKABLE RECENT SEARCHES */

document
    .querySelectorAll(
        ".search-item"
    )
    .forEach(item => {

        item.addEventListener(
            "click",
            () => {

                localStorage.setItem(
                    "trackId",
                    item.dataset.trackid
                );

                window.location.href =
                    "loading.html";

            }
        );

    });

/* PREVIEW PLAYER */

const previewBtn =
    document.getElementById(
        "previewBtn"
    );

let previewAudio = null;

if (
    songData.previewUrl &&
    songData.previewUrl !== "null"
) {

    previewAudio =
        new Audio(
            songData.previewUrl
        );

    previewBtn.addEventListener(
        "click",
        () => {

            if (
                previewAudio.paused
            ) {

                previewAudio.play();

                previewBtn.textContent =
                    "⏸ Pause Preview";

            } else {

                previewAudio.pause();

                previewBtn.textContent =
                    "▶ Play Preview";

            }

        }
    );

    previewAudio.addEventListener(
        "ended",
        () => {

            previewBtn.textContent =
                "▶ Play Preview";

        }
    );

} else {

    previewBtn.textContent =
        "Preview Not Available";

    previewBtn.disabled =
        true;

    previewBtn.style.opacity =
        "0.6";

    previewBtn.style.cursor =
        "not-allowed";

}

/* CLEAR SEARCH HISTORY */

const clearSearchesBtn =
    document.getElementById(
        "clearSearchesBtn"
    );

clearSearchesBtn.addEventListener(
    "click",
    () => {

        localStorage.removeItem(
            "recentSearches"
        );

        location.reload();

    }
);
const spotifyBtn =
    document.getElementById(
        "spotifyBtn"
    );

spotifyBtn.addEventListener(
    "click",
    () => {

        window.open(
            `https://open.spotify.com/track/${songData.trackId}`,
            "_blank"
        );

    }
);