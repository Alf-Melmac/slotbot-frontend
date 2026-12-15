import {EventEditDto, EventPostDto} from '../../../features/event/eventTypes';
import {createFormContext, UseFormReturnType} from '@mantine/form';
import {EventAction, EventActionProvider, useEventAction} from './EventActionContext';
import {EventPageProvider} from '../EventPageContext';
import {EventPageParams} from '../../../features/event/EventRoutes';
import {JSX, PropsWithChildren} from 'react';

//We just need the requirements to be strings...
type EventEditFormSlotType = Omit<EventEditDto['squadList'][number]['slotList'][number], 'requirements'> & {
	requirements: string[];
};
type EventEditFormSquadType = Omit<EventEditDto['squadList'][number], 'slotList' | 'requirements'> & {
	slotList: EventEditFormSlotType[];
	requirements: string[];
};
export type EventEditFormType = Omit<
	EventEditDto,
	'dateTime' | 'ownerGuild' | 'canRevokeShareable' | 'canUploadSlotlist' | 'requirements' | 'squadList'
> & {date: string; startTime: string; requirements: string[]; squadList: EventEditFormSquadType[]};

type EventWizardSlotType = Omit<EventPostDto['squadList'][number]['slotList'][number], 'requirements'> & {
	requirements: string[];
};
type EventWizardSquadType = Omit<EventPostDto['squadList'][number], 'slotList' | 'requirements'> & {
	slotList: EventWizardSlotType[];
	requirements: string[];
};
export type EventWizardFormType = Omit<EventPostDto, 'dateTime' | 'requirements' | 'squadList'> & {
	date: string;
	startTime: string;
	requirements: string[];
	squadList: EventWizardSquadType[];
};

export type EventActionFormType = EventEditFormType | EventWizardFormType;
/**
 * A workaround type that combines both EventEditFormType and EventWizardFormType.
 * This is necessary because some mantine type safety doesn't work with the union type.
 */
export type EventActionFormTypeWorkaround = EventEditFormType & EventWizardFormType;

const [EventEditFormProvider, useEventEditFormContext, useEventEditForm] = createFormContext<EventEditFormType>();
const [EventWizardFormProvider, useEventWizardFormContext, useEventWizardForm] =
	createFormContext<EventWizardFormType>();
export {useEventEditForm, useEventWizardForm};

export type EventActionFormReturn = UseFormReturnType<EventActionFormTypeWorkaround>;

type EventEditProviderProps = {
	form: UseFormReturnType<EventEditFormType>;
} & Pick<EventPageParams, 'eventId'> &
	Pick<EventAction, 'ownerGuild'>;

export function EventEditProvider(props: Readonly<PropsWithChildren<EventEditProviderProps>>): JSX.Element {
	const {eventId, ownerGuild, children, ...formProps} = props;
	return (
		<EventPageProvider eventId={eventId}>
			<EventActionProvider editMode={true} ownerGuild={ownerGuild}>
				<EventEditFormProvider {...formProps}>{children}</EventEditFormProvider>
			</EventActionProvider>
		</EventPageProvider>
	);
}

type EventWizardProviderProps = {
	form: UseFormReturnType<EventWizardFormType>;
};

export function EventWizardProvider(props: Readonly<PropsWithChildren<EventWizardProviderProps>>): JSX.Element {
	const {children, ...formProps} = props;
	return (
		<EventActionProvider editMode={false}>
			<EventWizardFormProvider {...formProps}>{children}</EventWizardFormProvider>
		</EventActionProvider>
	);
}

export function useFormContext(editMode = useEventAction().editMode): EventActionFormReturn {
	// oxlint-disable-next-line react-hooks/rules-of-hooks edit mode doesn't change
	return (editMode ? useEventEditFormContext() : useEventWizardFormContext()) as unknown as EventActionFormReturn;
}
