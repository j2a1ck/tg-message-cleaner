        const { Api, TelegramClient } = require("telegram")
        const { StringSession } = require("telegram/sessions")
        const input = require("input")
        require("dotenv").config()

        const apiId = Number(process.env.API_ID)
        console.log(apiId)
        const apiHash = process.env.API_HASH
        const stringSession = new StringSession(process.env.STRING_SESSION)

        ;(async () => {
            console.log("Loading interactive example...")
            const client = new TelegramClient(stringSession, apiId, apiHash, {
                connectionRetries: 5,
            })
        await client.start({
            phoneNumber: async () =>
            await input.text("put your phone number with +98 ?"),
            password: async () => await input.text("2fa password?"),
            phoneCode: async () => await input.text("telegram Code ?"),
            onError: (err) => console.log(err),
        })
        console.log(
            "You should now be connected. put your string session code in STRING_SESSION in .env"
        )
        console.log(client.session.save()) // Save this string to avoid logging in again
        await client.sendMessage("me", { message: "connected to bot" })

        const result = await client.invoke(
          new Api.messages.GetHistory({
            peer: process.env.TARGET_GROUP_USERNAME,
            addOffset: 0,
            limit: process.env.AMOUNT_OF_EVERY_DELETE,
          })
        )
          console.log(result)

        const channel = await client.invoke(
          new Api.channels.GetChannels({
            id: [process.env.TARGET_GROUP_USERNAME],
          })
        )

        const inputChannel = new Api.InputChannel({
            channelId: channel.chats[0].id.value,
            accessHash: channel.chats[0].accessHash.value,
        })

        const myMessages = result.messages.filter((m) => m.out)
        const idsToDelete = myMessages.map((m) => m.id)

        if (idsToDelete.length > 0) {
            const deleted = await client.invoke(
            new Api.channels.DeleteMessages({
                channel: inputChannel,
                id: idsToDelete,
            })
            )
            console.log(deleted)
            console.log(idsToDelete)
        }
        })();