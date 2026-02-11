import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useEffect,
  PropsWithChildren,
  useState,
  Dispatch,
  SetStateAction,
} from "react";
import { BackHandler, View, ViewStyle, StyleSheet } from "react-native";
import {
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { BlurView } from "expo-blur";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Component } from "../../types";

export type BottomSheetProps = {
  onDismiss?: () => void;
  onToggle?: (isOpened: boolean) => void;
  bottomInset?: number;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
};

export type BottomSheetHandle = {
  open: () => void;
  close: () => void;
  toggle: () => void;
};

const useRegisterHardwareBackButton = (
  bottomSheetRef: React.RefObject<BottomSheetModal | null>,
  onDismiss?: Function
) =>
  useEffect(() => {
    const handleBackButton = () => {
      bottomSheetRef.current?.close();
      onDismiss?.();

      return true;
    };

    const backButtonHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackButton
    );

    return () => backButtonHandler.remove();
  }, [bottomSheetRef, onDismiss]);

const useExposeBottomSheetHandle = (
  ref: React.ForwardedRef<BottomSheetHandle>,
  bottomSheetRef: React.RefObject<BottomSheetModal | null>,
  isOpened: boolean,
  setOpened: Dispatch<SetStateAction<boolean>>
) =>
  useImperativeHandle(
    ref,
    () => ({
      open: () => {
        setOpened(true);
        return bottomSheetRef.current?.present();
      },
      close: () => {
        setOpened(false);
        return bottomSheetRef.current?.dismiss();
      },
      toggle: () => {
        setOpened(!isOpened);
        return isOpened
          ? bottomSheetRef.current?.dismiss()
          : bottomSheetRef.current?.present();
      },
    }),
    [bottomSheetRef, isOpened, setOpened]
  );

export const BottomSheet = forwardRef<
  BottomSheetHandle,
  PropsWithChildren<BottomSheetProps>
>(function BottomSheet(
  { children, style, contentStyle, bottomInset, onDismiss, onToggle },
  ref
) {
  const [isOpened, setOpened] = useState(false);
  const bottomSheetRef = useRef<BottomSheetModal>(null);

  const { bottom } = useSafeAreaInsets();

  useExposeBottomSheetHandle(ref, bottomSheetRef, isOpened, setOpened);
  useRegisterHardwareBackButton(bottomSheetRef, onDismiss);

  useEffect(() => {
    onToggle?.(isOpened);
  }, [isOpened, onToggle]);

  const onBottomSheetDismiss = () => {
    setOpened(false);
    onDismiss?.();
  };

  const onBackdropPress = () => {
    setOpened(false);
    bottomSheetRef.current?.dismiss();
    onDismiss?.();
  };

  return (
    <BottomSheetModal
      detached
      enablePanDownToClose
      enableDynamicSizing
      stackBehavior="push"
      bottomInset={bottomInset ? bottomInset + bottom : bottom}
      style={[styles.bottomSheetModal, style]}
      backdropComponent={getBottomSheetBackdrop(onBackdropPress)}
      ref={bottomSheetRef}
      onDismiss={onBottomSheetDismiss}
      enableOverDrag={false}
    >
      <BottomSheetView>
        <View style={[styles.bottomSheetContainer, contentStyle]}>
          {children}
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
});

const getBottomSheetBackdrop = (onPress: () => void) => {
  const BottomSheetBackdrop: Component<BottomSheetBackdropProps> = ({
    style,
  }) => {
    return (
      <BlurView
        tint="dark"
        intensity={50}
        experimentalBlurMethod={"dimezisBlurView"}
        onTouchEnd={onPress}
        style={[styles.bottomSheetBackdrop, style]}
      />
    );
  };

  return BottomSheetBackdrop;
};

const styles = StyleSheet.create({
  bottomSheetModal: {
    marginHorizontal: 24,
  },
  bottomSheetContainer: {
    padding: 24,
    paddingTop: 0,
  },
  bottomSheetBackdrop: {
    flex: 1,
  },
});
