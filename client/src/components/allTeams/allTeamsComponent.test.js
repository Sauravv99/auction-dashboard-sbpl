import React from "react";
import { render, screen } from "@testing-library/react";
import AllTeamsComponent from "./allTeamsComponent";

jest.mock("../auction-details/PlayerDetailsModal", () => () => null);

test("shows all players eligible for auction in the Not Reserved list", () => {
  const players = [
    ...Array.from({ length: 30 }, (_, index) => ({
      "Sr No": index + 1,
      PlayerName: `Not Reserved Player ${index + 1}`,
      Team: "Not Reserved",
      Reserved: false,
    })),
    {
      "Sr No": 31,
      PlayerName: "Not Reserved Player 31",
      Team: "KKR",
      Reserved: "No",
    },
    {
      "Sr No": 32,
      PlayerName: "Reserved Player",
      Team: "Not Reserved",
      Reserved: true,
    },
  ];

  render(<AllTeamsComponent players={players} />);
  const notReservedCard = screen
    .getByRole("heading", { name: "Not Reserved" })
    .closest(".reserved-team-card");

  expect(notReservedCard).toHaveTextContent("Total Players: 31");
  expect(notReservedCard.querySelectorAll(".player-row")).toHaveLength(31);
  expect(notReservedCard).toHaveTextContent("Not Reserved Player 31");
  expect(notReservedCard).not.toHaveTextContent("Reserved Player");
  expect(notReservedCard.querySelector(".team-footer-text")).toHaveTextContent(
    "Showing 31 of 31 players"
  );
});
