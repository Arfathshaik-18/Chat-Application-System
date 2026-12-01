import {
    getNameOfChannel,
    createAndSaveChannel,
    getAllChannels,
    getChannel,
    isUserInChannel,
    getChannelById,
    getChannelMember,
    joinChannel,
    leaveChannelRepository,
    getChannelMessagesRepository,
    getChannelMembersRepo,
    removeMemberRepository
} from "../repository/channel.repository";

export const createChannel = async (name: string, description: string, createdBy: number, memberIds: number[] = []) => {

    const isNameExists = await getNameOfChannel(name);

    if (isNameExists) {
        throw new Error("Channel name already exists. Try with other name")
    }

    const channel = await createAndSaveChannel(name, description, createdBy);
    await joinChannel(channel.id, createdBy);

    for (let userId of memberIds) {
        if (userId !== createdBy) {
            await joinChannel(channel.id, userId);
        }
    }

    return channel;
}

export const getChannelMembersService = async (channelId: number) => {

    const channel = await getChannel(channelId);

    if (!channel) {
        throw new Error("Channel doesn't exist")
    }

    return await getChannelMembersRepo(channelId);
}

export const getChannels = async () => {
    return await getAllChannels()
}

export const viewChannelById = async (channelId: number) => {

    const channel = await getChannel(channelId)

    if (!channel) {
        throw new Error("Channel doesnt exist")
    }

    return await getChannelById(channelId);
}

export const createChannelMember = async (channelId: number, userId: number) => {

    const channel = await getChannel(channelId);

    if (!channel) {
        throw new Error("Channel doesnt exist")
    }

    const exsistingMember = await getChannelMember(channelId, userId);

    if (exsistingMember) {
        throw new Error("User already joined this channel")
    }

    return await joinChannel(channelId, userId);

}

export const leaveChannelService = async (channelId: number, userId: number) => {

    const exsistingMember = await getChannelMember(channelId, userId);

    if (!exsistingMember) {
        throw new Error("User doesnt exist in this channel")
    }

    return await leaveChannelRepository(channelId, userId);

}

export const getChannelMessagesService = async (channelId: number, userId: number) => {

    const exsistingMember = await getChannelMember(channelId, userId);

    if (!exsistingMember) {
        throw new Error("You are not a member of this channel")
    }

    return await getChannelMessagesRepository(channelId, userId);
}

export const addMembersService = async (channelId: number, userId: number, memberIds: number[]) => {

    const channel = await getChannel(channelId);

    if (!channel) {
        throw new Error("Channel doesn't exist")
    }

    const isRequesterMember = await isUserInChannel(channelId, userId);

    if (!isRequesterMember) {
        throw new Error("You are not belong to this channel")
    }

    const addedUserIds: number[] = []

    for (let requesterId of memberIds) {
        const alreadyUser = await isUserInChannel(requesterId, requesterId);
        if (!alreadyUser) {
            await joinChannel(channelId, requesterId);
            addedUserIds.push(requesterId);
        }
    }

    return {
        channelId,
        addedUserIds
    }
}

export const removeMemberService = async (channelId: number, targetedUserId: number, requesterId: number) => {

    const channel = await getChannel(channelId);

    if (!channel) {
        throw new Error("Channel doesn't found")
    }

    const creator = channel.createdBy;
    console.log(creator,requesterId);

    if (channel.createdBy != requesterId) {
        console.log(Number(creator) !== requesterId);
        throw new Error("Only the channel creator can remove members");
    }

    if (targetedUserId === requesterId) {
        throw new Error("Creator cannot remove themselves from the channel");
    }

    const isMember = await isUserInChannel(channelId, targetedUserId);
    if (!isMember) {
        throw new Error("User is not a member of this channel");
    }

    await removeMemberRepository(channelId, targetedUserId);

    return {
        channelId,
        removedUserId: targetedUserId,
    };
}