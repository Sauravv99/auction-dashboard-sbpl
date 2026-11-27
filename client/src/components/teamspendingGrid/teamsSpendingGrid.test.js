import React from "react";
import { render, screen } from "@testing-library/react";
import { TeamSpendingGrid } from "./teamsSpendingGrid";

test("reserves the base price for six future players in the seven-player max bid", () => {
  render(
    <TeamSpendingGrid
      teamStats={[
        {
          team: "KKR",
          spent: 0,
          remaining: 50000000,
          playersBought: 0,
        },
      ]}
      purse={50000000}
      formatINR={(value) => String(value)}
    />
  );

  expect(screen.getByText("Squad: 0/7")).toBeInTheDocument();
  expect(screen.getByText("Max Bid: 38000000")).toBeInTheDocument();
});

test("marks the squad complete after seven players", () => {
  render(
    <TeamSpendingGrid
      teamStats={[
        {
          team: "KKR",
          spent: 50000000,
          remaining: 0,
          playersBought: 7,
        },
      ]}
      purse={50000000}
      formatINR={(value) => String(value)}
    />
  );

  expect(screen.getByText("Squad: 7/7")).toBeInTheDocument();
  expect(screen.getByText("Squad Complete • Bidding Closed")).toBeInTheDocument();
});
