import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import LiveAuctionBoard from "./liveAuctionBoard";

jest.mock("./PlayerDetailsModal", () => ({ player, isOpen }) =>
  isOpen ? player.Contact : null
);

test("shows the most recently sold player and keeps their details accessible", () => {
  const players = [
    {
      "Sr No": 1,
      PlayerName: "Earlier Player",
      Sold: "Yes",
      Reserved: false,
      Team: "KKR",
      Price: 2000000,
      "last-updated": 1700000000000,
      Contact: "1111111111",
    },
    {
      "Sr No": 2,
      PlayerName: "Newest Player",
      Sold: "Yes",
      Reserved: false,
      Team: "NT",
      Price: 3000000,
      "last-updated": "2027-11-28T00:00:00.000Z",
      Contact: "2222222222",
    },
  ];

  const { container } = render(
    <LiveAuctionBoard
      players={players}
      formatINR={(value) => `pts ${value}`}
    />
  );

  expect(screen.getByText("Newest Player", { selector: ".last-player" })).toBeInTheDocument();
  fireEvent.click(container.querySelector(".auction-card"));
  expect(screen.getByText("2222222222")).toBeInTheDocument();
});

test("shuffles sold players while keeping the latest sold player pinned", () => {
  const players = [
    {
      "Sr No": 1,
      PlayerName: "Earlier Player",
      Sold: "Yes",
      Reserved: false,
      Team: "KKR",
      "last-updated": 1000,
    },
    {
      "Sr No": 2,
      PlayerName: "Newest Player",
      Sold: "Yes",
      Reserved: false,
      Team: "NT",
      "last-updated": 3000,
    },
    {
      "Sr No": 3,
      PlayerName: "Middle Player",
      Sold: "Yes",
      Reserved: false,
      Team: "SSS",
      "last-updated": 2000,
    },
  ];
  const randomSpy = jest
    .spyOn(Math, "random")
    .mockReturnValueOnce(0)
    .mockReturnValueOnce(0.99);

  const { container, rerender } = render(
    <LiveAuctionBoard
      players={players}
      formatINR={(value) => `pts ${value}`}
    />
  );
  const getSoldOrder = () =>
    Array.from(
      container.querySelectorAll(".auction-card.sold .player-name")
    ).map((player) => player.textContent);

  expect(getSoldOrder()).toEqual([
    "Newest Player",
    "Middle Player",
    "Earlier Player",
  ]);
  expect(
    screen.getByText("Newest Player", { selector: ".last-player" })
  ).toBeInTheDocument();

  rerender(
    <LiveAuctionBoard
      players={players.map((player) => ({ ...player }))}
      formatINR={(value) => `pts ${value}`}
    />
  );

  expect(getSoldOrder()).toEqual([
    "Newest Player",
    "Earlier Player",
    "Middle Player",
  ]);
  expect(
    screen.getByText("Newest Player", { selector: ".last-player" })
  ).toBeInTheDocument();
  randomSpy.mockRestore();
});
