import {EventEditDto, EventPostDto} from '../eventTypes';
import {EventEditFormType, EventWizardFormType} from '../../../contexts/event/action/EventActionFormContext';
import {
	replaceBooleanStringWithBoolean,
	replaceNullWithEmpty,
	replaceNullWithUndefined,
} from '../../../utils/typesHelper';
import {convertUtcToLocal, getDate, getTimeShort} from '../../../utils/dateHelper';

/**
 * Converts a {@link EventEditDto} to the format {@link EventEditFormType expected by the form}.
 */
export function convertDtoToFormEvent(dto: EventEditDto): EventEditFormType {
	const {dateTime, requirements, squadList, ...eventDto} = dto;
	handleNullForForm(eventDto);
	for (const detail of eventDto.details) {
		replaceBooleanStringWithBoolean(detail, 'text');
	}
	const date = convertUtcToLocal(dateTime);
	return {
		...eventDto,
		date: getDate(date),
		startTime: getTimeShort(date),
		requirements: requirements.map((r) => `${r}`),
		squadList: squadList.map((squad) => ({
			...squad,
			requirements: squad.requirements.map((r) => `${r}`),
			slotList: squad.slotList.map((slot) => ({
				...slot,
				requirements: slot.requirements.map((r) => `${r}`),
			})),
		})),
	};
}

/**
 * Converts a {@link EventPostDto} to the format {@link EventWizardFormType expected by the form}.
 */
export function convertDtoToWizardFormEvent(dto: EventPostDto): EventWizardFormType {
	const {dateTime: _, requirements, squadList, ...eventDto} = dto;
	handleNullForForm(eventDto);
	// @ts-expect-error There is no date or startTime
	return {
		...eventDto,
		requirements: requirements.map((r) => `${r}`),
		squadList: squadList.map((squad) => ({
			...squad,
			requirements: squad.requirements.map((r) => `${r}`),
			slotList: squad.slotList.map((slot) => ({
				...slot,
				requirements: slot.requirements.map((r) => `${r}`),
			})),
		})),
	};
}

function handleNullForForm(dto: Partial<EventEditDto> | Partial<EventPostDto>) {
	replaceNullWithEmpty(dto, ['description', 'extendedDescription', 'missionLength', 'missionType', 'pictureUrl']);
	replaceNullWithUndefined(dto, ['reserveParticipating']);
}
