import * as BackgroundTask from 'expo-background-task'
import * as TaskManager from 'expo-task-manager'

import { listItems } from './items-service'
import { checkAndNotifyAtNineAM, isNotificationRuntimeSupported } from './notification-service'

const NINE_AM_CHECK_TASK = 'bag-survivor-nine-am-check'

if (!TaskManager.isTaskDefined(NINE_AM_CHECK_TASK)) {
	TaskManager.defineTask(NINE_AM_CHECK_TASK, async () => {
		try {
			if (!isNotificationRuntimeSupported()) {
				return BackgroundTask.BackgroundTaskResult.Success
			}

			const items = await listItems()
			await checkAndNotifyAtNineAM(items)

			return BackgroundTask.BackgroundTaskResult.Success
		} catch {
			return BackgroundTask.BackgroundTaskResult.Failed
		}
	})
}

export async function registerNineAMBackgroundCheckTask () {
	if (!isNotificationRuntimeSupported()) {
		return
	}

	const status = await BackgroundTask.getStatusAsync()
	if (status === BackgroundTask.BackgroundTaskStatus.Restricted) {
		return
	}

	const isRegistered = await TaskManager.isTaskRegisteredAsync(NINE_AM_CHECK_TASK)
	if (isRegistered) {
		return
	}

	await BackgroundTask.registerTaskAsync(NINE_AM_CHECK_TASK, {
		minimumInterval: 15,
	})
}
