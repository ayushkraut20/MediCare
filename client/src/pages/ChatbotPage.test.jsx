import { fireEvent, render, screen, waitFor } from "../testUtils";
import { askChatbot } from "../api/chatbotApi";
import ChatbotPage from "./ChatbotPage";

jest.mock("../api/chatbotApi", () => ({
  askChatbot: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
});

test("requires privacy confirmation before submitting a general question", async () => {
  askChatbot.mockResolvedValue({
    answer: "Blood pressure measures the force of blood against artery walls [S1].",
    sources: [{ id: "S1", title: "Clinical basics", page: 3 }],
  });
  render(<ChatbotPage />);

  fireEvent.change(screen.getByLabelText("Your question"), {
    target: { value: "What does blood pressure measure?" },
  });
  const sendButton = screen.getByRole("button", { name: "Send" });
  expect(sendButton).toBeDisabled();
  expect(askChatbot).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("checkbox", {
    name: /I confirm this message contains no patient-identifying/i,
  }));
  fireEvent.click(sendButton);

  await waitFor(() => {
    expect(askChatbot).toHaveBeenCalledWith("What does blood pressure measure?", true);
  });
  expect(await screen.findByText("Blood pressure measures the force of blood against artery walls [S1]."))
    .toBeInTheDocument();
  expect(screen.getByText(/Clinical basics, page 3/)).toBeInTheDocument();
});

test("offers a hospital-wide patient-count example", () => {
  render(<ChatbotPage />);

  const questionInput = screen.getByLabelText("Your question");
  fireEvent.click(screen.getByRole("button", {
    name: "How many patients are in this hospital?",
  }));

  expect(questionInput).toHaveValue("How many patients are in this hospital?");
});

test("renders patient list returned by the authenticated chat API", async () => {
  askChatbot.mockResolvedValue({
    answer: "Showing 1 of 1 patient records:",
    patients: [{ barcode: "PAT001", givenName: "Asha", familyName: "Patil" }],
    sources: [{ id: "DB1", title: "Live patient registry" }],
  });
  render(<ChatbotPage />);

  fireEvent.change(screen.getByLabelText("Your question"), {
    target: { value: "give me patient list" },
  });
  fireEvent.click(screen.getByRole("checkbox", {
    name: /I confirm this message contains no patient-identifying/i,
  }));
  fireEvent.click(screen.getByRole("button", { name: "Send" }));

  expect(await screen.findByText("Asha Patil")).toBeInTheDocument();
  expect(screen.getByText("(PAT001)")).toBeInTheDocument();
});

test("renders doctor and ward records returned by the chat API", async () => {
  askChatbot.mockResolvedValue({
    answer: "Showing 1 doctor and 1 ward:",
    records: [
      { label: "Asha Rao" },
      { label: "ICU-1", details: "ICU, floor 2; 1 of 2 beds available" },
    ],
    sources: [{ id: "DB1", title: "Hospital directory" }],
  });
  render(<ChatbotPage />);

  fireEvent.change(screen.getByLabelText("Your question"), {
    target: { value: "Show me doctors" },
  });
  fireEvent.click(screen.getByRole("checkbox", {
    name: /I confirm this message contains no patient-identifying/i,
  }));
  fireEvent.click(screen.getByRole("button", { name: "Send" }));

  expect(await screen.findByText("Asha Rao")).toBeInTheDocument();
  expect(screen.getByText("ICU-1")).toBeInTheDocument();
  expect(screen.getByText(/1 of 2 beds available/)).toBeInTheDocument();
});

test("displays patient-data rejection from the API", async () => {
  askChatbot.mockRejectedValue({
    response: { data: { message: "Patient-specific questions are unavailable." } },
  });
  render(<ChatbotPage />);

  fireEvent.change(screen.getByLabelText("Your question"), {
    target: { value: "What medications are prescribed to patient 123?" },
  });
  fireEvent.click(screen.getByRole("checkbox", {
    name: /I confirm this message contains no patient-identifying/i,
  }));
  fireEvent.click(screen.getByRole("button", { name: "Send" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Patient-specific questions are unavailable."
  );
});
