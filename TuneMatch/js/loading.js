const trackId = localStorage.getItem("trackId");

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

        const track = data.tracks[0];

        // Fetch genres

        const genreResponse = await fetch(
            `https://ws.audioscrobbler.com/2.0/?method=artist.gettoptags&artist=${encodeURIComponent(track.artists[0].name)}&api_key=${LASTFM_API_KEY}&format=json`
        );

        const genreData =
            await genreResponse.json();

        const genres =
            genreData.toptags.tag
                .slice(0, 10)
                .map(tag => tag.name);

        loadingStatus.textContent =
            "Finding similar songs...";

        //fetch related tracks

        const relatedTracksResponse = await fetch(
            `https://ws.audioscrobbler.com/2.0/?method=track.getsimilar&artist=${encodeURIComponent(track.artists[0].name)}&track=${encodeURIComponent(track.name)}&api_key=${LASTFM_API_KEY}&format=json`
        );

        const relatedTracksData =
            await relatedTracksResponse.json();

        console.log(
            "Current Song:",
            track.name
        );

        console.log(
            "LastFM Response:",
            relatedTracksData
        );

        let relatedTracks = [];

        const similarTracks =
            relatedTracksData.similartracks?.track || [];

        for (
            const song of similarTracks.slice(0, 8)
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
                                "X-RapidAPI-Key": RAPID_API_KEY,
                                "X-RapidAPI-Host": RAPID_API_HOST
                            }
                        }
                    );

                const spotifySearchData =
                    await spotifySearchResponse.json();

                const spotifyTrack =
                    spotifySearchData.tracks?.[0]?.data ||
                    spotifySearchData.tracks?.items?.[0]?.data;

                if (spotifyTrack) {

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

            } catch (err) {

                console.log(
                    "Related song skipped",
                    err
                );

            }

        }

        relatedTracks =
            relatedTracks.filter(
                track =>
                    track &&
                    track.trackId
            );



        // Fetch similar artists

        const similarArtistsResponse =
            await fetch(
                `https://ws.audioscrobbler.com/2.0/?method=artist.getsimilar&artist=${encodeURIComponent(track.artists[0].name)}&api_key=${LASTFM_API_KEY}&format=json`
            );

        const similarArtistsData =
            await similarArtistsResponse.json();

        const similarArtists =
            similarArtistsData.similarartists.artist
                .slice(0, 5)
                .map(artist => ({
                    name: artist.name
                }));

        // Fetch top tracks

        const topTracksResponse =
            await fetch(
                `https://spotify81.p.rapidapi.com/artist_top_tracks?id=${track.artists[0].id}&market=US`,
                {
                    method: "GET",
                    headers: {
                        "X-RapidAPI-Key": RAPID_API_KEY,
                        "X-RapidAPI-Host": RAPID_API_HOST
                    }
                }
            );

        const topTracksData =
            await topTracksResponse.json();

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
                track.preview_url,

            albumImage:
                track.album.images[0].url,

            genres:
                genres,

            similarArtists:
                similarArtists,

            topTracks:
                topTracksData.tracks,

            trackId:
                track.id,

            durationMs:
                track.duration_ms,
            relatedTracks:
                relatedTracks,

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