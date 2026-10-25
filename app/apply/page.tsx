import AccentLine from "../components/AccentLine";
import PageHeader from "../components/PageHeader";
import SmallSectionBlock from "../components/SmallSectionBlock";

export default function ApplyPage(){
    return (
        <main className = "min-h-screen">
            <PageHeader headerTitle = "Apply!" />
            <section className = "m-25">
                <AccentLine color = "#112F65" /> 
                <h2> Why GRC? </h2>
                <div className = "mt-[70px] grid grid-cols-3 gap-6">
                    <SmallSectionBlock
                        title = "Lorem Ipsum"
                        description = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
                        color = "#327894"
                    />
                    <SmallSectionBlock
                        title = "Lorem Ipsum"
                        description = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
                        color = "#112F65"
                    />
                    <SmallSectionBlock
                        title = "Lorem Ipsum"
                        description = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
                        color = "#711A35"
                    />
                </div>

            </section>

            <section className = "bg-[#E6E9EA] py-25">
                <div className = "mx-25">
                    <div className = "mt-[0px]">
                        <AccentLine color = "#112F65"/>
                        <h2> Application Information </h2>
                        <div className = "mt-[70px] w-[935px] h-[605px] bg-[#FFFFFF] mx-auto flex flex-col items-center pb-8">
                            <div className = "flex-1 flex items-center justify-center">
                                <p className = "text-center max-w-[703px]"> Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. </p>
                            </div>
                            <button className = "mt-auto bg-[#112F65] text-white w-[428px] h-[101px]"> Apply Now </button>
                        </div>
                        </div>


                </div>

            </section>

        </main>
    )
}