import { fireEvent, render, screen } from "@testing-library/react";
import { FieldConfigProvider, useFieldConfig } from "./FieldConfigContext";

const ConfigurationControls = () => {
  const { isVisible, toggle, setDefault, getDefaultValue } = useFieldConfig();

  return (
    <div>
      <span>{isVisible("search", "barcode") ? "Shown" : "Hidden"}</span>
      <button onClick={() => toggle("search", "barcode")}>Toggle barcode</button>
      <button onClick={() => setDefault("search", "givenName", "Asha")}>Set name default</button>
      <span>{getDefaultValue("search", "givenName")}</span>
    </div>
  );
};

beforeEach(() => {
  localStorage.clear();
});

test("persists field visibility and default values", () => {
  render(
    <FieldConfigProvider>
      <ConfigurationControls />
    </FieldConfigProvider>
  );

  fireEvent.click(screen.getByRole("button", { name: "Toggle barcode" }));
  expect(screen.getByText("Hidden")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Set name default" }));
  expect(screen.getByText("Asha")).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem("fieldConfig"))).toMatchObject({
    visibility: { search: { barcode: false } },
    defaults: { search: { givenName: "Asha" } },
  });
});

test("migrates visibility settings stored by the earlier configuration format", () => {
  localStorage.setItem("fieldConfig", JSON.stringify({ search: { barcode: false } }));

  render(
    <FieldConfigProvider>
      <ConfigurationControls />
    </FieldConfigProvider>
  );

  expect(screen.getByText("Hidden")).toBeInTheDocument();
});
