import {
	closestCenter,
	DndContext,
	DragEndEvent,
	KeyboardSensor,
	PointerSensor,
	UniqueIdentifier,
	useSensor,
	useSensors,
} from '@dnd-kit/core';
import {SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy} from '@dnd-kit/sortable';
import {SortableItem, SortableItemProps} from './SortableItem';
import {useFormContext} from '../../../contexts/event/action/EventActionFormContext';
import {JSX, useState} from 'react';
import {Box, Overlay, useMantineTheme} from '@mantine/core';
import classes from './SortableList.module.css';
import {getFormFieldValue} from '../../../utils/formHelper';

/**
 * dnd-kit item
 */
export type BaseItem = {
	id: UniqueIdentifier;
};

/**
 * Props for {@link SortableList}.
 */
type SortableListProps<T extends BaseItem> = {
	formPath: string;
	renderItem: (item: T, index: number) => JSX.Element;
	onReorder?: (fromIndex: number, toIndex: number) => void;
} & Pick<SortableItemProps, 'itemProps' | 'iconProps'>;

export function SortableList<T extends BaseItem>(props: Readonly<SortableListProps<T>>): JSX.Element {
	const {formPath, renderItem, onReorder, ...sortableItemProps} = props;
	const form = useFormContext();
	const formValues = getFormFieldValue<T[]>(form, formPath);

	const sensors = useSensors(
		useSensor(PointerSensor),
		useSensor(KeyboardSensor, {
			coordinateGetter: sortableKeyboardCoordinates,
		})
	);

	function handleDragEnd(event: DragEndEvent): void {
		const {active, over} = event;

		if (over && active.id !== over.id) {
			const oldIndex = formValues.findIndex(({id}) => id === active.id);
			const newIndex = formValues.findIndex(({id}) => id === over.id);

			form.reorderListItem(formPath, {from: oldIndex, to: newIndex});
			onReorder?.(oldIndex, newIndex);
		}
	}

	const [sorting, setSorting] = useState(false);
	const theme = useMantineTheme();
	return (
		<>
			{sorting && <Overlay color={theme.colors.dark[8]} fixed />}
			<Box mod={{sorting}} className={classes.element}>
				<DndContext sensors={sensors} onDragEnd={handleDragEnd} collisionDetection={closestCenter}>
					<SortableContext items={formValues} strategy={verticalListSortingStrategy}>
						{formValues.map((item, index) => (
							<SortableItem
								key={item.id}
								id={item.id}
								sortable={formValues.length > 1}
								setSorting={setSorting}
								{...sortableItemProps}
							>
								{renderItem(item, index)}
							</SortableItem>
						))}
					</SortableContext>
				</DndContext>
			</Box>
		</>
	);
}
