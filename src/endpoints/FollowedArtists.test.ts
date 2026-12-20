import { expect, it, vi } from "vitest";
import { SpotifyApi } from "../SpotifyApi";
import { validArtist } from "../test/data/validArtist";
import type { FollowedArtists } from "../types";

it("uses the followed artists cursor to request the next page", async () => {
    const artist = validArtist();
    const href = "https://api.spotify.com/v1/me/following?type=artist&limit=1";
    const page: FollowedArtists = {
        artists: {
            href,
            items: [artist],
            limit: 1,
            next: `${href}&after=${artist.id}`,
            cursors: { after: artist.id },
            total: 2
        }
    };
    const api = SpotifyApi.withClientCredentials("test", "test");
    const request = vi.spyOn(api, "makeRequest").mockResolvedValue(page);

    const { artists } = await api.currentUser.followedArtists(undefined, 1);
    await api.currentUser.followedArtists(artists.cursors.after ?? undefined, 1);

    expect(request).toHaveBeenLastCalledWith("GET", `me/following?type=artist&after=${artist.id}&limit=1`);
});
