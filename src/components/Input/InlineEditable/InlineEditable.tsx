import {
	ActionIcon,
	AutocompleteProps,
	Box,
	Group,
	GroupProps,
	Stack,
	TextareaProps,
	TextInputProps,
} from '@mantine/core';
import {ComponentType, FocusEvent, JSX, useState} from 'react';
import {useClickOutside} from '@mantine/hooks';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faCheck, faPen, faXmark} from '@fortawesome/free-solid-svg-icons';

type EditableInputProps = TextInputProps | TextareaProps | AutocompleteProps;
type InlineEditableOwnProps<InputProps extends EditableInputProps> = {
	position?: 'stack' | 'group';
	/**
	 * Pass wrap to the group containing the input and buttons in edit mode and the action buttons.
	 */
	wrap?: GroupProps['wrap'];
	onSubmit: () => void;
	onCancel: () => void;
	viewModeComponent: ComponentType<InputProps>;
	editModeComponent: ComponentType<InputProps>;
	editModeMaxLengthComponent?: ComponentType<InputProps>;
};
export type InlineEditableProps<InputProps extends EditableInputProps> = InputProps &
	InlineEditableOwnProps<InputProps>;

export function InlineEditable<InputProps extends EditableInputProps>(
	props: Readonly<InlineEditableProps<InputProps>>
): JSX.Element {
	const {
		viewModeComponent,
		editModeComponent,
		editModeMaxLengthComponent,
		position = 'stack',
		wrap,
		onSubmit,
		onCancel,
		...rest
	} = props;
	// TypeScript can't narrow the rest of a generic intersection back to InputProps
	const inputProps = rest as unknown as InputProps;
	const ViewMode: ComponentType<InputProps> = viewModeComponent;

	const [viewMode, setViewMode] = useState(true);

	const submit = () => {
		onSubmit();
		setViewMode(true);
	};
	const cancel = () => {
		onCancel();
		setViewMode(true);
	};
	const ref = useClickOutside(cancel);

	if (viewMode) {
		const viewModeProps = {
			...inputProps,
			onFocus: (e: FocusEvent<HTMLInputElement> & FocusEvent<HTMLTextAreaElement>) => {
				inputProps.onFocus?.(e);
				setViewMode(false);
			},
			readOnly: true,
			rightSection: (
				<ActionIcon color={'gray'} variant={'subtle'} onClick={() => setViewMode(false)}>
					<FontAwesomeIcon icon={faPen} />
				</ActionIcon>
			),
		};
		return <ViewMode {...viewModeProps} />;
	}

	const editMode = (
		<EditMode
			inputProps={inputProps}
			component={inputProps.maxLength && editModeMaxLengthComponent ? editModeMaxLengthComponent : editModeComponent}
			position={position}
			wrap={wrap}
			onSubmit={submit}
			onCancel={cancel}
		/>
	);

	return position === 'group' ? (
		<Group gap={'xs'} wrap={wrap} ref={ref}>
			{editMode}
		</Group>
	) : (
		<Stack gap={'xs'} ref={ref}>
			{editMode}
		</Stack>
	);
}

type EditModeProps<InputProps extends EditableInputProps> = Pick<
	InlineEditableOwnProps<InputProps>,
	'position' | 'wrap' | 'onSubmit' | 'onCancel'
> & {
	inputProps: InputProps;
	component: ComponentType<InputProps>;
};

function EditMode<InputProps extends EditableInputProps>(props: Readonly<EditModeProps<InputProps>>): JSX.Element {
	const {inputProps, component: Input, position, wrap, onSubmit, onCancel} = props;
	const {label, required, value} = inputProps;

	const marginTop = position === 'group' && label ? 25 : undefined;
	return (
		<>
			<Box style={{flexGrow: position === 'group' ? 1 : undefined}}>
				<Input {...inputProps} autoFocus />
			</Box>
			<Group justify={'right'} gap={'xs'} wrap={wrap} mt={marginTop}>
				<ActionIcon color={'gray'} variant={'outline'} onClick={onCancel}>
					<FontAwesomeIcon icon={faXmark} />
				</ActionIcon>
				<ActionIcon variant={'filled'} onClick={onSubmit} disabled={required && !value}>
					<FontAwesomeIcon icon={faCheck} />
				</ActionIcon>
			</Group>
		</>
	);
}
