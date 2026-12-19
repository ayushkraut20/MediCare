import { fireEvent, render, screen } from "@testing-library/react";
import FieldCustomizationModal from "./FieldCustomizationModal";
import PatientSearchForm from "../patients/PatientSearchForm";
import { FieldConfigProvider } from "../../context/FieldConfigContext";

jest.mock("react-router-dom", () => ({
  Link: ({ to, children }) => <a href={to}>{children}</a>,
}));

const SearchCustomizationHarness = () => (
  <FieldConfigProvider>
    <PatientSearchForm onSearch={jest.fn()} onClear={jest.fn()} />
    <FieldCustomizationModal formKeys={["search"]} onClose={jest.fn()} />
  </FieldConfigProvider>
);

beforeEach(() => {
  localStorage.clear();
});

test("removes and restores a search field and applies a configured default", () => {
  render(<SearchCustomizationHarness />);

  fireEvent.change(screen.getByRole("textbox", { name: "Default value for Given Name" }), {
    target: { value: "Maya" },
  });
  expect(screen.getByRole("textbox", { name: "Given Name" })).toHaveValue("Maya");

  fireEvent.click(screen.getByRole("button", { name: "Remove Barcode" }));
  expect(screen.queryByRole("textbox", { name: "Barcode" })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Barcode" }));
  expect(screen.getByRole("textbox", { name: "Barcode" })).toBeInTheDocument();
});
