import * as BackgroundFetch from 'expo-background-fetch'
import * as TaskManager from 'expo-task-manager'

import { listItems } from './items-service'
import { checkAndNotifyAtNineAM, isNotificationRuntimeSupported } from './notification-service'

const NINE_AM_CHECK_TASK = 'bag-survivor-nine-am-check'

if (!TaskManager.isTaskDefined(NINE_AM_CHECK_TASK)) {
	TaskManager.defineTask(NINE_AM_CHECK_TASK, async () => {
		try {
			if (!isNotificationRuntimeSupported()) {
				return BackgroundFetch.BackgroundFetchResult.NoData
			}

			const items = await listItems()
			const didNotify = await checkAndNotifyAtNineAM(items)

			return didNotify
				? BackgroundFetch.BackgroundFetchResult.NewData
				: BackgroundFetch.BackgroundFetchResult.NoData
		} catch {
			return BackgroundFetch.BackgroundFetchResult.Failed
		}
	})
}

export async function registerNineAMBackgroundCheckTask () {
	if (!isNotificationRuntimeSupported()) {
		return
	}

	const status = await BackgroundFetch.getStatusAsync()
	if (
		status === BackgroundFetch.BackgroundFetchStatus.Restricted ||
		status === BackgroundFetch.BackgroundFetchStatus.Denied
	) {
		return
	}

	const isRegistered = await TaskManager.isTaskRegisteredAsync(NINE_AM_CHECK_TASK)
	if (isRegistered) {
		return
	}

	await BackgroundFetch.registerTaskAsync(NINE_AM_CHECK_TASK, {
		minimumInterval: 15 * 60,
		stopOnTerminate: false,
		startOnBoot: true,
	})
}
