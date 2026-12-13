import { useEffect, useState } from "react";
import Header from "../components/Header";
import "../css/Mail.css";
import { getFailMailStatus, getMails, updateFailMail } from "../api/mail";
import type { MailsByCustomerType } from "../types/dataTypes";
import type { DisplayError } from "../types/responseTypes";

function Mail() {
    const [error, setError] = useState<DisplayError | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [mails, setMails] = useState<MailsByCustomerType[] | null>(null);
    const [details, setDetails] = useState<MailsByCustomerType | null>(null);
    const [fail, setFail] = useState<boolean | null>(null);

    const MESSAGE_TIMEOUT = 3000;

    async function getFailMail() {
        setError(null);
        setLoading(true);

        const failMailResponse = await getFailMailStatus();
        if (failMailResponse.type === "ERROR") {
            setLoading(false);
            setError({
                title: `Error status: ${failMailResponse.status}`,
                description: failMailResponse.description,
            });
            setTimeout(() => {
                setError(null);
            }, MESSAGE_TIMEOUT);
            return;
        }

        setFail(failMailResponse.data);
        setLoading(false);
    }

    async function handleSetFailMail() {
        setError(null);
        setLoading(true);

        if (fail === null) {
            setLoading(false);
            setError({
                title: "Fail Mail",
                description: "Fail simulation status not found",
            });
            setTimeout(() => {
                setError(null);
            }, MESSAGE_TIMEOUT);
            return;
        }

        const failMailResponse = await updateFailMail(!fail);
        if (failMailResponse.type === "ERROR") {
            setLoading(false);
            setError({
                title: `Error status: ${failMailResponse.status}`,
                description: failMailResponse.description,
            });
            setTimeout(() => {
                setError(null);
            }, MESSAGE_TIMEOUT);
            return;
        }

        setFail(failMailResponse.data);
        setLoading(false);
    }

    async function handleGetMailsByEmail(
        event: React.SubmitEvent<HTMLFormElement>,
    ) {
        event.preventDefault();
        if (loading) {
            return;
        }

        setError(null);
        setLoading(true);

        const formData = new FormData(event.currentTarget);
        const email = String(formData.get("email"));

        const mailsResponse = await getMails(email);
        if (mailsResponse.type === "ERROR") {
            setLoading(false);
            setError({
                title: `Error status: ${mailsResponse.status}`,
                description: mailsResponse.description,
            });
            setTimeout(() => {
                setError(null);
            }, MESSAGE_TIMEOUT);
            return;
        }

        localStorage.setItem("customerEmail", email);
        setMails(mailsResponse.data);
        setDetails(mailsResponse.data[0]);
        getFailMail();
        setLoading(false);
    }

    useEffect(() => {
        const email = localStorage.getItem("customerEmail");
        const submitBtn: HTMLButtonElement | null =
            document.querySelector("#submitBtn");
        if (email && submitBtn) {
            submitBtn.click();
        }
    }, []);

    return (
        <section>
            <Header />
            <section className="mail page">
                <section className="panel">
                    <h2>Inbox</h2>
                    <form onSubmit={handleGetMailsByEmail}>
                        <label htmlFor="email">Email address</label>
                        <input
                            required
                            id="email"
                            type="email"
                            name="email"
                            defaultValue={
                                localStorage.getItem("customerEmail") ??
                                undefined
                            }
                            placeholder="account@example.com"
                        />
                        <button id="submitBtn" type={"submit"}>
                            Submit Email
                        </button>
                    </form>
                    {fail !== null && (
                        <button type={"button"} onClick={handleSetFailMail}>
                            Set simulate failure to {String(!fail)}
                        </button>
                    )}
                    <div className="spacer"></div>
                    {loading && <h3>Loading...</h3>}
                    {error && (
                        <h3>
                            {error.title} | {error.description}
                        </h3>
                    )}
                    {mails?.map((mail) => {
                        const date = new Date(mail.createdAt);
                        return (
                            <button
                                key={mail.id}
                                type="button"
                                onClick={() => {
                                    setDetails(mail);
                                }}
                                disabled={mail.id === details?.id}
                                className="message"
                            >
                                <h3>{date.toLocaleString()}</h3>
                                <h4>{`${mail.id} | ${mail.status}`}</h4>
                            </button>
                        );
                    })}
                    {(!mails || mails.length === 0) && <h3>Empty</h3>}
                </section>
                <section className="details">
                    <h2>Mail</h2>
                    <div>
                        {details?.body.split("\n").map((line) => (
                            <p className="line">{line}&nbsp;</p>
                        ))}
                    </div>
                </section>
            </section>
        </section>
    );
}

export default Mail;
