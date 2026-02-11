import { createContext, useContext, useMemo, useRef, useState } from "react";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { BottomSheet } from "./BottomSheet";
import type { Modal, BottomSheetRefs, BottomSheetState } from "./types";
import type { ComponentWithChildren } from "../../types";

const BottomSheetContext = createContext<BottomSheetState | null>(null);

const BottomSheetProvider: ComponentWithChildren = ({ children }) => {
  const refs = useRef<BottomSheetRefs>({});
  const [modals, setModals] = useState<Modal[]>([]);

  const value = useMemo<BottomSheetState>(
    () => ({
      setModals,
      getModalRef: (key) => {
        return refs.current[key];
      },
      removeModalRef: (key) => {
        refs.current[key].close();
        delete refs.current[key];
      },
    }),
    []
  );

  const renderedModals = useMemo(
    () =>
      modals.map(({ key, Element, props, config }) => (
        <BottomSheet
          key={key}
          ref={(ref) => {
            if (ref) {
              refs.current[key] = ref;
            }
          }}
          {...config}
        >
          <Element {...props} />
        </BottomSheet>
      )),
    [modals]
  );

  return (
    <BottomSheetContext.Provider value={value}>
      <BottomSheetModalProvider>
        {children}
        {renderedModals}
      </BottomSheetModalProvider>
    </BottomSheetContext.Provider>
  );
};

function useBottomSheetContext() {
  const context = useContext(BottomSheetContext);
  if (!context) {
    throw new Error(
      "useBottomSheetContext must be used within a BottomSheetContextProvider"
    );
  }
  return context;
}

export { BottomSheetProvider, useBottomSheetContext };
