const trackId = localStorage.getItem("trackId");
console.time("Total Loading Time");

const loadingStatus =
    document.getElementById(
        "loadingStatus"
    );

const messages = [

    "Fetching track details...",
    "Analyzing genres...",
    "Finding similar artists...",
    "Getting top tracks...",
    "Building recommendations..."

];

let messageIndex = 0;

const messageInterval =
    setInterval(() => {

        loadingStatus.textContent =
            messages[messageIndex];

        messageIndex =
            (messageIndex + 1)
            % messages.length;

    }, 800);

async function fetchTrackDetails() {

    try {

        // IMPORTANT:
        // Get the PREVIOUS song before overwriting songData

        const previousSong =
            JSON.parse(
                localStorage.getItem(
                    "songData"
                )
            );

        // Fetch track details

        console.time("Track Details");

        const response = await fetch(
            `https://spotify81.p.rapidapi.com/tracks?ids=${trackId}`,
            {
                method: "GET",
                headers: {
                    "X-RapidAPI-Key": RAPID_API_KEY,
                    "X-RapidAPI-Host": RAPID_API_HOST
                }
            }
        );

        const data = await response.json();
        console.timeEnd("Track Details");

        const track = data.tracks[0];
        if (
            !track ||
            !track.artists ||
            !track.artists.length
        ) {

            throw new Error(
                "Track information is unavailable for this song."
            );

        }

        // Fetch genres

        console.time("Genres");

        const genreResponse = await fetch(
            `https://ws.audioscrobbler.com/2.0/?method=artist.gettoptags&artist=${encodeURIComponent(track.artists[0].name)}&api_key=${LASTFM_API_KEY}&format=json`
        );

        const genreData =
            await genreResponse.json();

        console.timeEnd("Genres");

        const genres =
            genreData.toptags.tag
                .slice(0, 10)
                .map(tag => tag.name);

        loadingStatus.textContent =
            "Finding similar songs...";




        // Fetch similar artists

        console.time("Similar Artists");

        const similarArtistsResponse =
            await fetch(
                `https://ws.audioscrobbler.com/2.0/?method=artist.getsimilar&artist=${encodeURIComponent(track.artists[0].name)}&api_key=${LASTFM_API_KEY}&format=json`
            );

        const similarArtistsData =
            await similarArtistsResponse.json();

        console.timeEnd("Similar Artists");

        const similarArtists =
            similarArtistsData.similarartists.artist
                .slice(0, 5)
                .map(artist => ({
                    name: artist.name
                }));


        // Create current song object

        const songData = {

            trackName:
                track.name,

            artistName:
                track.artists[0].name,

            artistId:
                track.artists[0].id,

            popularity:
                track.popularity,

            previewUrl:
                track.preview_url || null,

            albumImage:
                track.album.images[0].url,

            genres:
                genres,

            similarArtists:
                similarArtists,

            // topTracks:
            //     topTracksData.tracks,
            topTracks: [],


            trackId:
                track.id,

            durationMs:
                track.duration_ms,
            relatedTracks:
                [],

        };


        // Save current song

        localStorage.setItem(
            "songData",
            JSON.stringify(songData)
        );

        // Recent Searches

        let searches =
            JSON.parse(
                localStorage.getItem(
                    "recentSearches"
                )
            ) || [];

        if (previousSong) {

            searches.unshift({

                trackName:
                    previousSong.trackName,

                artistName:
                    previousSong.artistName,

                trackId:
                    localStorage.getItem(
                        "previousTrackId"
                    )

            });

        }

        // Remove duplicates

        searches =
            searches.filter(
                (item, index, self) =>

                    item.trackId &&

                    index ===
                    self.findIndex(
                        search =>
                            search.trackId ===
                            item.trackId
                    )
            );

        // Keep only 5 items

        searches =
            searches.slice(0, 5);


        localStorage.setItem(
            "recentSearches",
            JSON.stringify(searches)
        );

        // Store current track id for next search

        localStorage.setItem(
            "previousTrackId",
            trackId
        );

        clearInterval(
            messageInterval
        );


        console.timeEnd("Total Loading Time");
        console.log("Redirecting...");

        window.location.href =
            "dashboard.html";

    } catch (error) {

        console.error(
            "Error:",
            error
        );
        alert(
            error.message
        );

        clearInterval(
            messageInterval
        );

        document.body.innerHTML = `

            <div
                style="
                    display:flex;
                    flex-direction:column;
                    justify-content:center;
                    align-items:center;
                    height:100vh;
                    background:#0f172a;
                    color:white;
                    text-align:center;
                    padding:20px;
                "
            >

                <h1>
                    Something Went Wrong
                </h1>

                <p>
                    Unable to fetch recommendations.
                </p>

                <button
                    onclick="location.href='index.html'"
                    style="
                        padding:12px 20px;
                        border:none;
                        border-radius:10px;
                        cursor:pointer;
                    "
                >
                    Back To Search
                </button>

            </div>

        `;

    }

}

fetchTrackDetails();