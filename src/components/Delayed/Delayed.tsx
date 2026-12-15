import {ComponentType, JSX, useEffect, useState} from 'react';
import {LoadingOverlayProps, SkeletonProps} from '@mantine/core';

type DelayedComponentProps = SkeletonProps | LoadingOverlayProps;
type DelayedProps<ComponentProps extends DelayedComponentProps> = ComponentProps & {
	component: ComponentType<ComponentProps>;
};

/**
 * Shows children after this delay
 */
export const DELAY = 700;

/**
 * Shows children after a delay of {@link DELAY}ms.
 *
 * Supported components:
 * <ul>
 *     <li>{@link SkeletonProps}</li>
 *     <li>{@link LoadingOverlayProps}</li>
 * </ul>
 */
export function Delayed<ComponentProps extends DelayedComponentProps>(
	props: Readonly<DelayedProps<ComponentProps>>
): JSX.Element {
	const {component, ...rest} = props;
	// TypeScript can't narrow the rest of a generic intersection back to ComponentProps
	const componentProps = rest as unknown as ComponentProps;
	const DelayedComponent: ComponentType<ComponentProps> = component;

	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const timer = setTimeout(() => setVisible(true), DELAY);
		return (): void => {
			clearTimeout(timer);
		};
	}, []);

	if (visible) {
		return <DelayedComponent {...componentProps} />;
	}
	return <></>;
}
