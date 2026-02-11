import { Dispatch, SetStateAction } from "react";
import { Component } from "../../types";
import { BottomSheetHandle, BottomSheetProps } from "./BottomSheet";

export type ModalHandle = string;

export type Modal = {
  key: ModalHandle;
  Element: Component<any>;
  props: object;
  config: BottomSheetProps;
};

export type BottomSheetState = {
  setModals: Dispatch<SetStateAction<Modal[]>>;
  getModalRef: (handle: ModalHandle) => BottomSheetHandle;
  removeModalRef: (handle: ModalHandle) => void;
};

export type BottomSheetRefs = Record<ModalHandle, BottomSheetHandle>;
