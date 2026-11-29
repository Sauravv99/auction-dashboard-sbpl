import React, { useMemo, useEffect, useState, useRef } from "react";
import PlayerDetailsModal from "./PlayerDetailsModal";
import hammerSoundFile from "../../assests/sounds/auction-hammer.mp3";

import kkrLogo from "../../assests/images/KKR-logo.jpg";
import rcbLogo from "../../assests/images/RCB-logo.jpg";
import sssLogo from "../../assests/images/SSS-logo.jpg";
import ntLogo from "../../assests/images/Nagpur Titans-logo.jpg";

import "./liveAuctionBoard.css";

 const TEAM_LOGOS = {
    KKR: kkrLogo,
    RCB: rcbLogo,
    SSS: sssLogo,
    // "Bombaywala 11": bwLogo,
    // "Director King - Srimali Warriors": swLogo,
    "NT": ntLogo,
  };

  const TEAM_NAMES = {
    KKR: "Kalash Knight Riders",
    // CSK: "Central Super Kings",
    SSS: "Shrimali Super Strikers",
    RCB:"Royal Challengers Brahmin",
    // "Bombaywala 11": "Bombaywala 11",
    // "Director King - Srimali Warriors": "Director King - Srimali Warriors",
    "NT": "Nagpur Titans",
  };


const isSold = (p) => (p?.Sold || "").toLowerCase() === "yes";

const isReservedFalse = (p) =>
  p?.Reserved === false ||
  p?.Reserved === "No" ||
  p?.Reserved === "false" ||
  !p?.Reserved;

const getUpdatedAt = (player) => {
  const value =
    player["last-updated"] ?? player.lastUpdated ?? player.lastUpdatedAt;
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value !== "string" || !value.trim()) return 0;

  const numericValue = Number(value);
  if (Number.isFinite(numericValue)) return numericValue;

  const parsedValue = Date.parse(value);
  return Number.isFinite(parsedValue) ? parsedValue : 0;
};

const shuffle = (items) => {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const LiveAuctionBoard = ({ players = [], formatINR }) => {
  // ❌ no need for prevSoldSet now
  const [lastSold, setLastSold] = useState(null);
  const hammerSound = useRef(new Audio(hammerSoundFile));
  const prevLatestTsRef = useRef(null);

  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // const auctionList = useMemo(() => {
  //   return players
  //     .filter(isReservedFalse)
  //     .sort((a, b) => (isSold(b) ? 1 : 0) - (isSold(a) ? 1 : 0));
  // }, [players]);


  const { auctionList, lastSoldFromTime } = useMemo(() => {
    const eligible = players.filter(isReservedFalse);
    const soldPlayers = eligible.filter(isSold);
    const unsoldPlayers = eligible.filter((p) => !isSold(p));
    const latestSold = soldPlayers.length
      ? soldPlayers.reduce((latest, p) =>
          getUpdatedAt(p) > getUpdatedAt(latest) ? p : latest
        )
      : null;
    const otherSoldPlayers = latestSold
      ? soldPlayers.filter((player) => player !== latestSold)
      : soldPlayers;
    const orderedSoldPlayers = latestSold
      ? [latestSold, ...shuffle(otherSoldPlayers)]
      : shuffle(otherSoldPlayers);

    return {
      auctionList: [...orderedSoldPlayers, ...shuffle(unsoldPlayers)],
      lastSoldFromTime: latestSold,
    };
  }, [players]);

  // keep state in sync with memo (in case you want animations later)
  // useEffect(() => {
  //   setLastSold(lastSoldFromTime);
  // }, [lastSoldFromTime]);

  // keep state in sync with memo AND play hammer only when there's a NEW latest sold
  useEffect(() => {
    if (!lastSoldFromTime) {
      setLastSold(null);
      prevLatestTsRef.current = null;
      return;
    }

    const currentTs = getUpdatedAt(lastSoldFromTime);

    // 🔨 Play sound ONLY if we already had a latest timestamp AND this one is newer
    if (
      prevLatestTsRef.current !== null &&
      currentTs > prevLatestTsRef.current
    ) {
      try {
        hammerSound.current.currentTime = 0;
        hammerSound.current.play().catch(() => {});
      } catch (e) {
        // ignore audio errors
      }
    }

    prevLatestTsRef.current = currentTs;
    setLastSold(lastSoldFromTime);
  }, [lastSoldFromTime]);

  // ⬇ your status text effect (unchanged)
  useEffect(() => {
    const messages = [
      "Waiting for auction data…",
      "Fetching latest bids…",
      "Syncing auction data…",
      "Updating player status…",
      "Refreshing team spend…",
      "Finalizing live updates…",
    ];

    let index = 0;
    const el = document.getElementById("auctionStatusText");

    const interval = setInterval(() => {
      if (el) {
        el.textContent = messages[index % messages.length];
        index++;
      }
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <div className="live-feed-wrapper">
        {/* LAST SOLD PINNED CARD – now based on latest "last-updated" */}
        {lastSold && (
          <div className="last-sold-card glow-animate">
            <div className="last-sold-label">JUST SOLD</div>
            <div className="last-sold-main">
              <span className="last-player">{lastSold.PlayerName}</span>
              <span className="last-arrow">→</span>
              <span className="last-team">
                <img src={TEAM_LOGOS[lastSold.Team]} alt={lastSold.Team} />
                {TEAM_NAMES[lastSold.Team] || lastSold.Team}
              </span>
              <span className="last-price">
                {/* ⚠️ formatINR expects a number; pass price directly */}
                {formatINR(Number(lastSold.Price || 0))}
              </span>
            </div>
          </div>
        )}

        {/* LIVE HEADER */}
        <div className="live-feed-header">
          <div className="live-pulse">
            <span className="pulse-dot" />
            LIVE AUCTION
          </div>
          <div className="live-count">
            Sold <b>{auctionList.filter(isSold).length}</b> /{" "}
            {auctionList.length}
          </div>
        </div>

        {/* FEED */}
        {players.length > 0 ? (
          <div className="live-feed-list">
            {auctionList.map((p, i) => {
              const sold = isSold(p);

              return (
                <div
                  key={p["Sr No"] ?? p.PlayerName ?? i}
                  className={`auction-card ${sold ? "sold pop-in" : "unsold"}`}
                  onClick={() => {
                    setSelectedPlayer(p);
                    setIsModalOpen(true);
                  }}
                >
                  {/* Player */}
                  <div className="auction-player">
                    <div className="player-avatar">
                      {p.PlayerName?.split(" ")
                        .map((w) => w[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
                    <div>
                      <div className="player-name">{p.PlayerName}</div>
                      {!sold && <div className="player-status">In auction</div>}
                    </div>
                  </div>

                  {/* Result */}
                  {sold ? (
                    <div className="auction-result">
                      <div className="team-info">
                        <img
                          className="team-logo"
                          src={TEAM_LOGOS[p.Team]}
                          alt={p.Team}
                        />
                        <span className="team-name">
                          {TEAM_NAMES[p.Team] || p.Team}
                        </span>
                      </div>

                      <span className="sold-price">
                        {formatINR(Number(p.Price || 0))}
                      </span>
                    </div>
                  ) : (
                    <div className="awaiting-hammer">Awaiting hammer 🔔</div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="auction-status-text">
            <span className="status-dot" />
            <span id="auctionStatusText">Fetching latest bids…</span>
          </p>
        )}
      </div>
      <PlayerDetailsModal
        player={selectedPlayer}
        teamDisplayName={TEAM_NAMES[selectedPlayer?.Team]}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};

export default LiveAuctionBoard;
