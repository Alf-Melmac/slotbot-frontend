import {JSX} from 'react';
import {Button, Group, Modal, ModalProps, Stack, Tabs, Text, Title} from '@mantine/core';
import {T} from '../../T';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faCircleCheck, faCircleXmark} from '@fortawesome/free-regular-svg-icons';
import classes from './FeaturePreview.module.css';
import {FeatureFlag, MaybeFeatureFlag, useGetFeatureFlags} from '../../../features/featureFlag/useGetFeatureFlags';
import slotbotServerClient from '../../../hooks/slotbotServerClient';
import {UseMutateFunction, useMutation, useQueryClient} from '@tanstack/react-query';
import {AxiosError} from 'axios';
import {AnchorBlank} from '../../Text/AnchorBlank';

type FeaturePreviewProps = Pick<ModalProps, 'opened' | 'onClose'>;

export function FeaturePreview(props: Readonly<FeaturePreviewProps>): JSX.Element {
	const featureQuery = useGetFeatureFlags();

	const queryClient = useQueryClient();
	const toggleFeatureFlag = (feature: MaybeFeatureFlag) =>
		slotbotServerClient
			.post<boolean>('/feature-flags', feature, {headers: {'Content-Type': 'text/plain'}})
			.then((res) => res.data);
	const {mutate, isPending} = useMutation<boolean, AxiosError, MaybeFeatureFlag>({
		mutationFn: toggleFeatureFlag,
		onSuccess: (data, variables) => {
			queryClient.setQueryData(['feature-flags'], (flags: MaybeFeatureFlag[]) => {
				if (data) {
					return [...flags, variables];
				}
				return flags.filter((flag) => flag !== variables);
			});
		},
	});

	if (featureQuery.isLoading) {
		return <></>;
	}

	function leftSide(feature: MaybeFeatureFlag): JSX.Element {
		return featureQuery.data?.includes(feature) ? (
			<FontAwesomeIcon icon={faCircleCheck} color={'green'} />
		) : (
			<FontAwesomeIcon icon={faCircleXmark} />
		);
	}

	return (
		<Modal
			opened={props.opened}
			onClose={props.onClose}
			title={<T k={'userMenu.featurePreview'} />}
			size={'xl'}
			classNames={{body: classes.card}}
		>
			{featureQuery.isSuccess && (
				<Tabs
					orientation={'vertical'}
					defaultValue={FeatureFlag.GUILD_CREATION}
					classNames={{tabLabel: classes.tabLabel}}
				>
					<Tabs.List>
						<Tabs.Tab value={FeatureFlag.GUILD_CREATION} leftSection={leftSide(FeatureFlag.GUILD_CREATION)}>
							Guild creation
						</Tabs.Tab>
					</Tabs.List>

					<Tabs.Panel value={FeatureFlag.GUILD_CREATION}>
						<Stack p={'md'}>
							<Group justify={'space-between'}>
								<Title order={3}>Guild creation</Title>
								<FeatureToggle
									feature={FeatureFlag.GUILD_CREATION}
									featureFlags={featureQuery.data}
									mutate={mutate}
									isPending={isPending}
								/>
							</Group>
							<Text>
								Create a community directly on the website, without a Discord server. Adding members to a community
								created this way isn’t possible yet. To organise events with your members, import your Discord server
								instead.
							</Text>
							<AnchorBlank href={'https://discord.gg/HSkgZNhfNK'} size={'sm'}>
								Give Feedback
							</AnchorBlank>
						</Stack>
					</Tabs.Panel>
				</Tabs>
			)}
		</Modal>
	);
}

type FeatureToggleProps = {
	feature: MaybeFeatureFlag;
	featureFlags: MaybeFeatureFlag[];
	mutate: UseMutateFunction<boolean, AxiosError, string>;
	isPending: boolean;
};

function FeatureToggle({feature, featureFlags, mutate, isPending}: Readonly<FeatureToggleProps>): JSX.Element {
	return (
		<Button size={'xs'} variant={'default'} loading={isPending} onClick={() => mutate(feature)}>
			{featureFlags.includes(feature) ? 'Disable' : 'Enable'}
		</Button>
	);
}
