import {ComponentType, JSX, useEffect, useState} from 'react';
import {ButtonProps, CardProps, StackProps, TitleProps} from '@mantine/core';
import {DELAY} from './Delayed';

type DelayedComponentProps = CardProps | TitleProps | ButtonProps | StackProps;
type DelayedVisibleProps<ComponentProps extends DelayedComponentProps> = ComponentProps & {
	component: ComponentType<ComponentProps>;
};

/**
 * Shows children after a delay of {@link DELAY}ms. Uses styles to hide the component instead of not rendering it.
 *
 * Supported components:
 * <ul>
 *     <li>{@link CardProps}</li>
 *     <li>{@link TitleProps}</li>
 *     <li>{@link ButtonProps}</li>
 *     <li>{@link StackProps}</li>
 * </ul>
 * @see Delayed
 */
export function DelayedVisible<ComponentProps extends DelayedComponentProps>(
	props: Readonly<DelayedVisibleProps<ComponentProps>>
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

	const visibilityProps: ComponentProps = {...componentProps, display: visible ? componentProps.display : 'none'};
	return <DelayedComponent {...visibilityProps} />;
}
