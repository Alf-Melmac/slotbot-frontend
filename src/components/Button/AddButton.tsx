import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faPlus} from '@fortawesome/free-solid-svg-icons';
import {Group, GroupProps, Text, ThemeIcon, UnstyledButton} from '@mantine/core';
import {Link, LinkProps} from 'react-router';
import {TextKey} from '../../contexts/language/Language';
import {T} from '../T';
import {JSX} from 'react';
import classes from './AddButton.module.css';

type AddButtonProps = {
	label: TextKey;
	mt?: GroupProps['mt'];
	mb?: GroupProps['mb'];
} & (
	| {
			onClick: () => void;
			disabled?: boolean;
			to?: never;
	  }
	| {
			onClick?: never;
			disabled?: never;
			to: LinkProps['to'];
	  }
);

export function AddButton(props: Readonly<AddButtonProps>): JSX.Element {
	const {label, disabled, mt, mb, onClick, to} = props;

	const content = (
		<Group gap={6} mt={mt} mb={mb} wrap={'nowrap'}>
			<ThemeIcon variant={'filled'} radius={'xl'} className={classes.actionIcon} mod={{disabled}}>
				<FontAwesomeIcon icon={faPlus} />
			</ThemeIcon>
			<Text>
				<T k={label} />
			</Text>
		</Group>
	);

	// Typescript shenanigans
	if (to) {
		return (
			<UnstyledButton component={Link} to={to}>
				{content}
			</UnstyledButton>
		);
	}

	return (
		<UnstyledButton onClick={onClick} disabled={disabled}>
			{content}
		</UnstyledButton>
	);
}
