import {JSX, useEffect, useState} from 'react';
import {Anchor, Group, Input, InputWrapperProps, Stack, Text} from '@mantine/core';
import slotbotServerClient from '../../../hooks/slotbotServerClient';
import {useMutation} from '@tanstack/react-query';
import {AxiosError} from 'axios';
import {T} from '../../T';
import {Dropzone, ErrorCode, FileRejection, MIME_TYPES} from '@mantine/dropzone';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faFileCircleXmark, faFileImport, faImage} from '@fortawesome/free-solid-svg-icons';
import {useLanguage} from '../../../contexts/language/Language';

export type UploadImageProps = {
	onSuccess?: (fileUrl: string) => void;
};

export function UploadImage(props: Readonly<UploadImageProps>): JSX.Element {
	const [formData, setFormData] = useState<FormData>();
	const [error, setError] = useState<InputWrapperProps['error']>();
	const [loading, setLoading] = useState(false);

	const {t} = useLanguage();

	const postImageFile = () =>
		slotbotServerClient
			.post<string>('/files/uploadImage', formData, {
				headers: {'Content-Type': 'multipart/form-data'},
			})
			.then((res) => res.data);
	const {mutate} = useMutation<string, AxiosError>({
		mutationFn: postImageFile,
		onMutate: () => {
			setLoading(true);
		},
		onSuccess: (fileUrl) => {
			props.onSuccess?.(fileUrl);
		},
		onError: (error) => {
			setError(error.message);
		},
		onSettled: () => {
			setFormData(undefined);
			setLoading(false);
		},
	});

	useEffect(() => {
		if (!formData) return;
		mutate();
	}, [formData]);

	function onDrop(files: File[]): void {
		setError(undefined);
		const value = files.at(0);
		if (!value) return;
		const formData = new FormData();
		formData.append('file', value);
		setFormData(formData);
	}

	function onReject(fileRejections: FileRejection[]): void {
		const fileRejectionMessages = fileRejections.flatMap((rejection) =>
			rejection.errors.map((rejectionError) => {
				switch (rejectionError.code as ErrorCode) {
					case ErrorCode.FileInvalidType:
						return t('dropzone.error.fileInvalidType.image');
					case ErrorCode.FileTooLarge:
						return t('dropzone.error.fileTooLarge');
					case ErrorCode.TooManyFiles:
						return t('dropzone.error.tooManyFiles');
					default:
						return rejectionError.message;
				}
			})
		);
		setError(
			fileRejectionMessages
				.filter((message, index) => fileRejectionMessages.indexOf(message) === index)
				.reduce((prev, curr) => `${prev} ${curr}`, '')
		);
	}

	return (
		<Input.Wrapper error={error}>
			<Dropzone
				onDrop={onDrop}
				onReject={onReject}
				accept={[MIME_TYPES.png, MIME_TYPES.jpeg, 'image/jpg']}
				maxFiles={1}
				maxSize={2097000}
				loading={loading}
			>
				<Group justify={'center'} gap={'xl'} style={{minHeight: 100, pointerEvents: 'none'}} wrap={'nowrap'}>
					<Dropzone.Accept>
						<FontAwesomeIcon icon={faFileImport} size={'2x'} />
					</Dropzone.Accept>
					<Dropzone.Reject>
						<FontAwesomeIcon icon={faFileCircleXmark} size={'2x'} />
					</Dropzone.Reject>
					<Dropzone.Idle>
						<FontAwesomeIcon icon={faImage} size={'2x'} />
					</Dropzone.Idle>

					<Stack gap={7}>
						<Text size={'lg'} inline>
							<T k={'dropzone.placeholder.upload.image'} />
						</Text>
						<Anchor inline>
							<T k={'dropzone.placeholder.select.image'} />
						</Anchor>
					</Stack>
				</Group>
			</Dropzone>
		</Input.Wrapper>
	);
}
