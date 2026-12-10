import Header from '../components/Header';
import "../css/Mail.css"

function Mail() {

    return (
        <section>
            <Header />
            <section className='mail page'>
                <section className='panel'>
                    <h2>Inbox</h2>
                    <button>Mail</button>
                    <button>Mail</button>
                    <button>Mail</button>
                    <button>Mail</button>
                    <button>Mail</button>
                    <button>Mail</button>
                    <button>Mail</button>
                </section>
                <section className='details'>
                    <h2>Body</h2>
                    <p>Lorem ipsum dolor sit amet consectetur, adipisicing elit. Modi dolorem minus odio iure dignissimos, consequuntur nemo perspiciatis in dolore ad delectus nihil cum asperiores autem. Atque modi corrupti quisquam qui!</p>
                </section>
            </section>
        </section>
    );
}

export default Mail;