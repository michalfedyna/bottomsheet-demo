import React, { PropsWithChildren } from "react";

export type Component<T = object> = React.FC<T>;

export type ComponentWithChildren<T = object> = React.FC<PropsWithChildren<T>>;
