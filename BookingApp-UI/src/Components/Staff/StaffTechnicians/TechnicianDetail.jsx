import DetailProfile from './DetailProfile.jsx';
import DetailPersonal from './DetailPersonal.jsx';
import DetailStaff from './DetailStaff.jsx';
import DetailWallet from './DetailWallet.jsx';
import DetailServices from './DetailServices.jsx';
import DetailSkills from './DetailSkills.jsx';
import DetailLocations from './DetailLocations.jsx';
import DetailSchedules from './DetailSchedules.jsx';
import DetailRatings from './DetailRatings.jsx';
export default function TechnicianDetail({ data }) {
    const services = Array.isArray(data.technicianServiceDTOS) ? data.technicianServiceDTOS : [];
    const skills = Array.isArray(data.nameSkillTechnician) ? data.nameSkillTechnician : [];
    const locations = Array.isArray(data.locationTechnicianDTOS) ? data.locationTechnicianDTOS : [];
    const schedules = Array.isArray(data.technicianScheduleDTOS) ? data.technicianScheduleDTOS : [];
    const ratings = Array.isArray(data.ratingDTOS) ? data.ratingDTOS : [];
    const wallet = data.technicianWalletDTO;
    const banks = Array.isArray(wallet?.linkBankAccountDTOS) ? wallet.linkBankAccountDTOS : [];
    return (
        <>
            <DetailProfile data={data} />
            <DetailPersonal data={data} />
            <DetailStaff data={data} />
            <DetailWallet data={data} wallet={wallet} banks={banks} />
            <DetailServices services={services} />
            <DetailSkills skills={skills} />
            <DetailLocations locations={locations} />
            <DetailSchedules schedules={schedules} />
            <DetailRatings ratings={ratings} />
        </>
    );
}
