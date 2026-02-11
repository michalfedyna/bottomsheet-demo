import { useMemo } from "react";
import { useBottomSheetContext } from "./Context";
import { Modal, ModalHandle } from "./types";
import { Component } from "../../types";

export const useBottomSheet = () => {
  const { setModals, getModalRef, removeModalRef } = useBottomSheetContext();

  return useMemo(() => {
    const create = async <T extends object>(
      key: ModalHandle,
      Element: Component<T>,
      props: T,
      config: Modal["config"]
    ): Promise<ModalHandle> => {
      return new Promise<ModalHandle>((resolve) => {
        setModals((prev) => {
          const foundModal = prev.find((item) => item.key === key);

          if (foundModal) {
            resolve(foundModal.key);
            return prev;
          }

          const newModal: Modal = {
            key,
            Element,
            props,
            config,
          };

          resolve(key);

          return [...prev, newModal];
        });
      });
    };

    const remove = async (handle: ModalHandle) => {
      return new Promise<void>((resolve) => {
        setModals((prev) => {
          const filtered = prev.filter((item) => item.key !== handle);

          resolve();

          return [...filtered];
        });

        removeModalRef(handle);
      });
    };

    const open = (handle: ModalHandle) => {
      getModalRef(handle)?.open();
    };

    const close = (handle: ModalHandle) => {
      getModalRef(handle)?.close();
    };

    const toggle = (handle: ModalHandle) => {
      getModalRef(handle)?.toggle();
    };

    return { create, remove, open, close, toggle };
  }, [setModals, getModalRef, removeModalRef]);
};
