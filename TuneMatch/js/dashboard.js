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

// Related songs//
const relatedSongsGrid =
    document.getElementById(
        "relatedSongsGrid"
    );

songData.relatedTracks
    .forEach(song => {

        const minutes =
            Math.floor(
                song.durationMs / 60000
            );

        const seconds =
            Math.floor(
                (song.durationMs % 60000)
                / 1000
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
                alt="${song.name}"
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

/* TOP TRACKS */

const songsGrid =
    document.getElementById(
        "songsGrid"
    );

songData.topTracks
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

                <h5>

                    ${song.name}

                </h5>

                <p>

                    ${song.artists[0].name}

                </p>

                <span class="track-duration">

                    <i class="bi bi-clock"></i>
                    ${duration}

                </span>


            </div>

        `;

    });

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