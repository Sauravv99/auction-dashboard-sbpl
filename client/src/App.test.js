import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import App from "./App";
import { fetchPlayers } from "./api/players";

jest.mock("./api/players", () => ({
  fetchPlayers: jest.fn(),
}));
jest.mock("./components/auction-details/PlayerDetailsModal", () => () => null);

beforeEach(() => {
  fetchPlayers.mockResolvedValue([]);
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test("refreshes auction data every 15 seconds while the dashboard is open", async () => {
  jest.useFakeTimers();
  render(<App />);

  await act(async () => {
    await Promise.resolve();
  });
  fireEvent.click(screen.getAllByRole("button", { name: "Enter Live Auction" })[0]);

  expect(fetchPlayers).toHaveBeenCalledTimes(1);
  expect(screen.getByText("Kalash Knight Riders")).toBeInTheDocument();
  expect(screen.getByText("Shrimali Super Strikers")).toBeInTheDocument();
  expect(screen.getByText("Royal Challengers Brahmin")).toBeInTheDocument();
  expect(screen.getByText("Nagpur Titans")).toBeInTheDocument();

  await act(async () => {
    jest.advanceTimersByTime(15000);
    await Promise.resolve();
  });

  expect(fetchPlayers).toHaveBeenCalledTimes(2);
});

test("shows a refresh error instead of silently hiding a failed request", async () => {
  const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
  fetchPlayers.mockRejectedValueOnce(new Error("network unavailable"));

  render(<App />);

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Failed to load players"
  );
  consoleError.mockRestore();
});
