import {Fragment, JSX} from 'react';
import dayjs from 'dayjs';
import {Card, Flex, Group, Paper, Text} from '@mantine/core';
import classes from './HomeEventList.module.css';
import homeClasses from './Home.module.css';
import utilsClasses from '../../utils/styleUtils.module.css';
import cx from 'clsx';
import {T} from '../../components/T';
import {AnchorLink} from '../../components/Text/AnchorLink';
import {Bold} from '../../components/Text/Bold';
import slotbotServerClient from '../../hooks/slotbotServerClient';
import {useQuery} from '@tanstack/react-query';
import {GeneralError} from '../../components/error/GeneralError';
import {CalendarEventDto} from '../event/eventTypes';
import {HomeEventListLoading} from './HomeEventListLoading';
import {convertUtcToLocal} from '../../utils/dateHelper';
import {useGuildContext} from '../../contexts/guildcontext/GuildContext';

export function HomeEventList(): JSX.Element {
	const {guildUrlPath} = useGuildContext();
	const getEventsAroundToday = () =>
		slotbotServerClient.get<CalendarEventDto[]>(`/events/calendar${guildUrlPath}/around-today`).then((res) => res.data);
	const query = useQuery({
		queryKey: ['events-around-today'],
		queryFn: getEventsAroundToday,
	});
	if (query.isError) return <GeneralError error={query.error} />;
	if (query.isLoading) return <HomeEventListLoading />;

	const items: JSX.Element[] = [];
	let prevMonth: number | undefined;
	let todayShown = false;
	for (const event of query.data ?? []) {
		const eventDate = convertUtcToLocal(event.start);
		const currentMonth = eventDate.month();
		const isFirstEventOfMonth = prevMonth !== currentMonth;
		prevMonth = currentMonth;

		const showToday: boolean = !todayShown && dayjs().isSameOrBefore(eventDate, 'day');
		todayShown ||= showToday;

		items.push(
			<Fragment key={event.id}>
				{isFirstEventOfMonth && <Text className={classes.month}>{eventDate.format('MMMM')}</Text>}
				{showToday && (
					<Flex align={'center'}>
						<hr className={cx(utilsClasses.timelineRuler, utilsClasses.timelineRulerLeft)} />
						<Text mx={'sm'} size={'sm'}>
							<T k={'today'} />
						</Text>
						<hr className={cx(utilsClasses.timelineRuler, utilsClasses.timelineRulerRight)} />
					</Flex>
				)}
				<AnchorLink to={`/events/${event.id}`}>
					<Group wrap={'nowrap'} className={classes.item}>
						<Paper className={classes.date}>
							<Text size={'xs'}>{eventDate.format('dd')}</Text>
							<Bold size={'md'}>{eventDate.date()}</Bold>
						</Paper>
						<Text
							className={cx(classes.link, utilsClasses.ellipsis, {
								[utilsClasses.colorUnset]: dayjs().isSame(eventDate, 'day'),
							})}
						>
							{event.title}
						</Text>
					</Group>
				</AnchorLink>
			</Fragment>
		);
	}

	// noinspection com.intellij.reactbuddy.ArrayToJSXMapInspection
	return (
		<Card px={0} py={4} className={cx(classes.links, homeClasses.homeChild)}>
			{items}
		</Card>
	);
}
