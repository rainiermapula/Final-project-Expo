import { supabase } from '@/services/supabase';
import { Task } from '@/types';
import * as Haptics from 'expo-haptics';
import { Alert } from 'react-native';

// Table name updated to match your schema image
const tableName = 'appnotes';

export const fetchTask = async (
    setGetTask: (tasks: Task[]) => void, 
    setLoading: (loading: boolean) => void
) => {
    setLoading(true);
    try {
        const { data, error } = await supabase
            .from(tableName)
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        setGetTask(data || []);
    } catch (error: any) {
        Alert.alert('Error fetching tasks', error.message);
    } finally {
        setLoading(false);
    }
};

export const handleSubmit = async (
    newTitle: string,
    newDesc: string,
    setNewTitle: (title: string) => void,
    setNewDesc: (desc: string) => void,
    setIsAddModalVisible: (visible: boolean) => void,
    setGetTask: (tasks: Task[]) => void,
    setLoading: (loading: boolean) => void
) => {
    if (!newTitle.trim()) {
        Alert.alert('Error', 'Title is required');
        return;
    }

    setLoading(true);
    try {
        // 1. Get the current authenticated user's ID
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            throw new Error("You must be logged in to create a note.");
        }

        // 2. Insert the note with the user_id included
        const { error } = await supabase
            .from(tableName)
            .insert([{ 
                title: newTitle, 
                description: newDesc,
                user_id: user.id // Matches the 'user_id' column in your image
            }]);

        if (error) throw error;

        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setNewTitle('');
        setNewDesc('');
        setIsAddModalVisible(false);
        fetchTask(setGetTask, setLoading);
    } catch (error: any) {
        Alert.alert('Error creating task', error.message);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
        setLoading(false);
    }
};

export const updateTask = async (
    selectedTask: Task | null,
    updateTitle: string,
    updateDesc: string,
    setIsEditModalVisible: (visible: boolean) => void,
    setSelectedTask: (task: Task | null) => void,
    setGetTask: (tasks: Task[]) => void,
    setLoading: (loading: boolean) => void
) => {
    if (!selectedTask) return;

    setLoading(true);
    try {
        const { error } = await supabase
            .from(tableName)
            .update({ title: updateTitle, description: updateDesc })
            .eq('id', selectedTask.id);

        if (error) throw error;

        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setIsEditModalVisible(false);
        setSelectedTask(null);
        fetchTask(setGetTask, setLoading);
    } catch (error: any) {
        Alert.alert('Update failed', error.message);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
        setLoading(false);
    }
};

export const deleteTask = async (
    id: number,
    setGetTask: (tasks: Task[]) => void,
    setLoading: (loading: boolean) => void
) => {
    setLoading(true);
    try {
        const { error } = await supabase
            .from(tableName)
            .delete()
            .eq('id', id);

        if (error) throw error;

        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        fetchTask(setGetTask, setLoading);
    } catch (error: any) {
        Alert.alert('Delete failed', error.message);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
        setLoading(false);
    }
};
